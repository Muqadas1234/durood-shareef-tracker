import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { withAdminLoginRequired } from '@/lib/auth-guards';
import { SessionPayload } from '@/lib/auth-helpers';
import PDFDocument from 'pdfkit';

/**
 * GET /api/admin/export-pdf
 * Generates an aggregated PDF report containing:
 * - Total Records
 * - Monthly Aggregations
 * - Top Countries
 * - Top Cities
 */
async function exportPdfHandler(
  request: Request,
  context: { params: Record<string, string>; user: SessionPayload }
) {
  try {
    const { searchParams } = new URL(request.url);
    const filterCountry = searchParams.get('country');
    const filterCity = searchParams.get('city');

    let baseFilter = `WHERE 1=1`;
    const queryParams: any[] = [];
    let paramIndex = 1;

    if (filterCountry) {
      baseFilter += ` AND country = $${paramIndex++}`;
      queryParams.push(filterCountry);
    }
    if (filterCity) {
      baseFilter += ` AND city = $${paramIndex++}`;
      queryParams.push(filterCity);
    }

    // 1. Overall Stats
    const statsResult = await pool.query(
      `SELECT COUNT(*) as total_entries, SUM(count) as total_durood FROM public.durood_entries ${baseFilter}`,
      queryParams
    );
    const totalEntries = parseInt(statsResult.rows[0].total_entries || '0', 10);
    const totalDurood = parseInt(statsResult.rows[0].total_durood || '0', 10);

    // 2. Month-Year Aggregation
    const monthlyResult = await pool.query(
      `SELECT 
        to_char(created_at, 'YYYY-MM') as month_year,
        COUNT(*) as entry_count,
        SUM(count) as durood_sum
       FROM public.durood_entries 
       ${baseFilter}
       GROUP BY month_year 
       ORDER BY month_year DESC
       LIMIT 12`,
      queryParams
    );

    // 3. Top Countries
    const countryResult = await pool.query(
      `SELECT 
        country, 
        COUNT(*) as entry_count, 
        SUM(count) as durood_sum 
       FROM public.durood_entries 
       ${baseFilter}
       GROUP BY country 
       ORDER BY durood_sum DESC 
       LIMIT 10`,
      queryParams
    );

    // 4. Top Cities
    const cityResult = await pool.query(
      `SELECT 
        city, 
        country,
        COUNT(*) as entry_count, 
        SUM(count) as durood_sum 
       FROM public.durood_entries 
       ${baseFilter}
       GROUP BY city, country 
       ORDER BY durood_sum DESC 
       LIMIT 15`,
      queryParams
    );

    // 5. Fetch all published events with attendance data (for PDF)
    const eventsResult = await pool.query(`
      SELECT 
        e.id, e.title, e.description, 
        TO_CHAR(e.event_date, 'YYYY-MM-DD') as event_date,
        e.start_time, e.end_time, e.venue, e.organizer, e.contact_number,
        COALESCE(att.submission_count, 0)::int as submission_count,
        COALESCE(att.total_attendees, 0)::int as total_attendees
      FROM public.events e
      LEFT JOIN (
        SELECT event_id, COUNT(*) as submission_count, SUM(COALESCE(members, 1)) as total_attendees
        FROM public.event_attendance
        GROUP BY event_id
      ) att ON att.event_id = e.id
      WHERE e.is_published = true
      ORDER BY e.event_date DESC
    `);

    // Pre-fetch all registration breakdowns for events that have attendance
    const eventRegistrations: Record<string, any[]> = {};
    for (const evt of eventsResult.rows) {
      if (evt.submission_count > 0) {
        const regsResult = await pool.query(
          `SELECT name, city, members, feedback 
           FROM public.event_attendance 
           WHERE event_id = $1 
           ORDER BY created_at ASC`,
          [evt.id]
        );
        eventRegistrations[evt.id] = regsResult.rows;
      }
    }

    // Generate PDF Buffer
    const pdfBuffer = await new Promise<Buffer>((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const buffers: Buffer[] = [];

      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        resolve(Buffer.concat(buffers));
      });
      doc.on('error', reject);

      // --- Title ---
      doc.fontSize(24).fillColor('#059669').text('Durood Tracker Data Report', { align: 'center' });
      doc.moveDown(0.5);
      doc.fontSize(12).fillColor('#64748b').text(`Generated on: ${new Date().toLocaleString()}`, { align: 'center' });
      
      if (filterCountry || filterCity) {
        const filterText = `Filters Applied -> Country: ${filterCountry || 'All'} | City: ${filterCity || 'All'}`;
        doc.moveDown(0.5);
        doc.fontSize(10).fillColor('#ef4444').text(filterText, { align: 'center' });
      }
      doc.moveDown(2);

      // --- Executive Summary ---
      doc.fontSize(18).fillColor('#0f172a').text('Executive Summary');
      doc.moveTo(50, doc.y + 5).lineTo(550, doc.y + 5).strokeColor('#e2e8f0').stroke();
      doc.moveDown(1);
      
      doc.fontSize(12).fillColor('#334155').text(`Total Recitation Entries: ${totalEntries.toLocaleString()}`);
      doc.moveDown(0.5);
      doc.text(`Total Durood Recited: ${totalDurood.toLocaleString()}`);
      doc.moveDown(2);

      // Helper for tables
      const drawTable = (title: string, headers: string[], rows: any[][]) => {
        // Add new page if close to bottom
        if (doc.y > 650) doc.addPage();

        doc.fontSize(16).fillColor('#0f172a').text(title);
        doc.moveTo(50, doc.y + 5).lineTo(550, doc.y + 5).strokeColor('#e2e8f0').stroke();
        doc.moveDown(1);

        const startX = 50;
        let currentY = doc.y;

        // Headers
        doc.fontSize(10).fillColor('#64748b');
        headers.forEach((header, i) => {
          doc.text(header, startX + (i * 150), currentY, { width: 140, align: i === headers.length - 1 ? 'right' : 'left' });
        });
        
        currentY += 15;
        doc.moveTo(startX, currentY).lineTo(550, currentY).strokeColor('#cbd5e1').stroke();
        currentY += 10;

        // Rows
        doc.fillColor('#0f172a');
        rows.forEach(row => {
          if (currentY > 750) {
            doc.addPage();
            currentY = 50;
          }
          row.forEach((cell, i) => {
            doc.text(cell.toString(), startX + (i * 150), currentY, { width: 140, align: i === row.length - 1 ? 'right' : 'left' });
          });
          currentY += 15;
        });
        doc.y = currentY + 20;
      };

      // --- Monthly Trend ---
      if (monthlyResult.rows.length > 0) {
        drawTable(
          'Monthly Recitation Trend',
          ['Month-Year', 'Entries', 'Total Recited'],
          monthlyResult.rows.map(r => [r.month_year, r.entry_count, r.durood_sum.toLocaleString()])
        );
      }

      // --- Top Countries ---
      if (countryResult.rows.length > 0) {
        drawTable(
          'Top Countries',
          ['Country', 'Entries', 'Total Recited'],
          countryResult.rows.map(r => [r.country, r.entry_count, r.durood_sum.toLocaleString()])
        );
      }

      // --- Top Cities ---
      if (cityResult.rows.length > 0) {
        drawTable(
          'Top Cities',
          ['City, Country', 'Entries', 'Total Recited'],
          cityResult.rows.map(r => [`${r.city}, ${r.country}`, r.entry_count, r.durood_sum.toLocaleString()])
        );
      }

      // ═══════════════════════════════════════════════════
      // EVENT ATTENDANCE SECTION
      // ═══════════════════════════════════════════════════
      if (eventsResult.rows.length > 0) {
        doc.addPage();

        // Section title — same style as "Executive Summary"
        doc.fontSize(24).fillColor('#059669').text('Event Attendance Report', { align: 'center' });
        doc.moveDown(0.5);
        doc.fontSize(12).fillColor('#64748b').text(`${eventsResult.rows.length} Published Event(s)`, { align: 'center' });
        doc.moveDown(2);

        for (const evt of eventsResult.rows) {
          if (doc.y > 450) doc.addPage();

          // Event title — same style as "Monthly Recitation Trend" etc.
          doc.fontSize(16).fillColor('#0f172a').text(evt.title);
          doc.moveTo(50, doc.y + 5).lineTo(550, doc.y + 5).strokeColor('#e2e8f0').stroke();
          doc.moveDown(1);

          // Event details as inline text — same style as Executive Summary
          const evtDate = new Date(evt.event_date);
          const dateStr = evtDate.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

          doc.fontSize(10).fillColor('#334155');
          doc.text(`Date:  ${dateStr}`);
          doc.moveDown(0.3);
          doc.text(`Time:  ${evt.start_time} - ${evt.end_time}`);
          doc.moveDown(0.3);
          doc.text(`Venue:  ${evt.venue}`);
          if (evt.organizer) {
            doc.moveDown(0.3);
            doc.text(`Organizer:  ${evt.organizer}`);
          }
          if (evt.contact_number) {
            doc.moveDown(0.3);
            doc.text(`Contact:  ${evt.contact_number}`);
          }
          if (evt.description) {
            doc.moveDown(0.3);
            doc.fontSize(9).fillColor('#64748b').text(`Description:  ${evt.description}`);
          }
          doc.moveDown(1);

          // Attendance stats — same style as Executive Summary stats
          doc.fontSize(12).fillColor('#334155');
          doc.text(`Total Registrations: ${evt.submission_count}`);
          doc.moveDown(0.3);
          doc.text(`Total People Attended: ${evt.total_attendees}`);
          doc.moveDown(1.5);

          // Registration breakdown table — using same drawTable style
          if (evt.submission_count > 0) {
            const regs = eventRegistrations[evt.id] || [];

            if (doc.y > 600) doc.addPage();

            // Table title
            doc.fontSize(12).fillColor('#0f172a').text('Registrations Breakdown');
            doc.moveTo(50, doc.y + 5).lineTo(550, doc.y + 5).strokeColor('#e2e8f0').stroke();
            doc.moveDown(1);

            const startX = 50;
            let cy = doc.y;

            // Headers — same style as drawTable headers
            doc.fontSize(10).fillColor('#64748b');
            doc.text('#', startX, cy, { width: 30 });
            doc.text('Name', startX + 35, cy, { width: 150 });
            doc.text('City', startX + 190, cy, { width: 120 });
            doc.text('Members', startX + 315, cy, { width: 55, align: 'right' });
            doc.text('Feedback', startX + 380, cy, { width: 120 });

            cy += 15;
            doc.moveTo(startX, cy).lineTo(550, cy).strokeColor('#cbd5e1').stroke();
            cy += 10;

            // Rows — same style as drawTable rows
            doc.fillColor('#0f172a').fontSize(10);
            regs.forEach((reg: any, idx: number) => {
              if (cy > 730) {
                doc.addPage();
                cy = 50;
              }
              doc.text((idx + 1).toString(), startX, cy, { width: 30 });
              doc.text(reg.name, startX + 35, cy, { width: 150, lineBreak: false });
              doc.text(reg.city || '-', startX + 190, cy, { width: 120, lineBreak: false });
              doc.text((reg.members || 1).toString(), startX + 315, cy, { width: 55, align: 'right' });
              doc.text(reg.feedback || '-', startX + 380, cy, { width: 120, lineBreak: false });
              cy += 15;
            });

            // Total row
            cy += 5;
            doc.moveTo(startX, cy).lineTo(550, cy).strokeColor('#cbd5e1').stroke();
            cy += 10;
            doc.fontSize(10).fillColor('#059669').font('Helvetica-Bold');
            doc.text('TOTAL', startX, cy, { width: 30 });
            doc.text('', startX + 35, cy, { width: 150 });
            doc.text('', startX + 190, cy, { width: 120 });
            doc.text(evt.total_attendees.toString(), startX + 315, cy, { width: 55, align: 'right' });
            doc.font('Helvetica');
            cy += 15;

            doc.y = cy + 10;
          } else {
            doc.fontSize(10).fillColor('#94a3b8').text('No attendance recorded for this event.');
            doc.moveDown(1);
          }

          // Spacing between events
          doc.moveDown(1);
          if (doc.y < 700) {
            doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#e2e8f0').lineWidth(0.5).stroke();
            doc.moveDown(1.5);
          }
        }
      }

      // End document
      doc.end();
    });

    return new NextResponse(pdfBuffer as any, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="durood_report.pdf"'
      }
    });

  } catch (err: unknown) {
    console.error('Admin PDF export error:', err);
    return NextResponse.json({ success: false, error: 'Failed to generate PDF' }, { status: 500 });
  }
}

export const GET = withAdminLoginRequired(exportPdfHandler);
