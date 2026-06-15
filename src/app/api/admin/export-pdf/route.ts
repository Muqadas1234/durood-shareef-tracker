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

        doc.fontSize(20).fillColor('#059669').font('Helvetica-Bold')
          .text('Event Attendance Report', { align: 'center' });
        doc.moveDown(0.3);
        doc.fontSize(10).fillColor('#94a3b8').font('Helvetica')
          .text(`${eventsResult.rows.length} event(s) found`, { align: 'center' });
        doc.moveDown(0.5);
        doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#e2e8f0').lineWidth(1).stroke();
        doc.moveDown(1.5);

        for (const evt of eventsResult.rows) {
          if (doc.y > 500) doc.addPage();

          // Event Title
          doc.fontSize(14).fillColor('#0a3a2f').font('Helvetica-Bold').text(evt.title);
          doc.moveDown(0.2);
          doc.moveTo(50, doc.y).lineTo(250, doc.y).strokeColor('#059669').lineWidth(1.5).stroke();
          doc.moveDown(0.6);

          // Event Details
          doc.fontSize(9).fillColor('#94a3b8').font('Helvetica-Bold').text('DATE');
          const evtDate = new Date(evt.event_date);
          doc.fontSize(10).fillColor('#334155').font('Helvetica')
            .text(evtDate.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
          doc.moveDown(0.3);

          doc.fontSize(9).fillColor('#94a3b8').font('Helvetica-Bold').text('TIME');
          doc.fontSize(10).fillColor('#334155').font('Helvetica')
            .text(`${evt.start_time} — ${evt.end_time}`);
          doc.moveDown(0.3);

          doc.fontSize(9).fillColor('#94a3b8').font('Helvetica-Bold').text('VENUE');
          doc.fontSize(10).fillColor('#334155').font('Helvetica').text(evt.venue);
          doc.moveDown(0.3);

          if (evt.organizer) {
            doc.fontSize(9).fillColor('#94a3b8').font('Helvetica-Bold').text('ORGANIZER');
            doc.fontSize(10).fillColor('#334155').font('Helvetica').text(evt.organizer);
            doc.moveDown(0.3);
          }

          if (evt.contact_number) {
            doc.fontSize(9).fillColor('#94a3b8').font('Helvetica-Bold').text('CONTACT');
            doc.fontSize(10).fillColor('#334155').font('Helvetica').text(evt.contact_number);
            doc.moveDown(0.3);
          }

          if (evt.description) {
            doc.fontSize(9).fillColor('#94a3b8').font('Helvetica-Bold').text('DESCRIPTION');
            doc.fontSize(9).fillColor('#475569').font('Helvetica').text(evt.description);
            doc.moveDown(0.3);
          }

          doc.moveDown(0.5);

          // Attendance Breakdown
          if (evt.submission_count > 0) {
            const regs = eventRegistrations[evt.id] || [];

            doc.fontSize(9).fillColor('#94a3b8').font('Helvetica-Bold')
              .text('REGISTRATIONS BREAKDOWN');
            doc.moveDown(0.3);

            const startX = 60;
            let cy = doc.y;

            // Table headers
            doc.fontSize(8).fillColor('#64748b').font('Helvetica-Bold');
            doc.text('#', startX, cy, { width: 20 });
            doc.text('Name', startX + 25, cy, { width: 140 });
            doc.text('City', startX + 170, cy, { width: 110 });
            doc.text('Members', startX + 285, cy, { width: 50, align: 'center' });
            doc.text('Feedback', startX + 340, cy, { width: 140 });

            cy += 13;
            doc.moveTo(startX, cy).lineTo(540, cy).strokeColor('#e2e8f0').lineWidth(0.5).stroke();
            cy += 6;

            doc.font('Helvetica').fillColor('#334155').fontSize(8);
            regs.forEach((reg: any, idx: number) => {
              if (cy > 730) {
                doc.addPage();
                cy = 50;
              }
              doc.text((idx + 1).toString(), startX, cy, { width: 20 });
              doc.text(reg.name, startX + 25, cy, { width: 140, lineBreak: false });
              doc.text(reg.city || '-', startX + 170, cy, { width: 110, lineBreak: false });
              doc.text((reg.members || 1).toString(), startX + 285, cy, { width: 50, align: 'center' });
              doc.text(reg.feedback || '-', startX + 340, cy, { width: 140, lineBreak: false });
              cy += 14;
            });

            doc.y = cy + 5;

            // Total line
            doc.moveTo(startX, doc.y).lineTo(540, doc.y).strokeColor('#059669').lineWidth(1).stroke();
            doc.moveDown(0.5);

            doc.fontSize(11).fillColor('#059669').font('Helvetica-Bold')
              .text(`Total Registrations: ${evt.submission_count}    |    Total People Attended: ${evt.total_attendees}`);
          } else {
            doc.fontSize(10).fillColor('#94a3b8').font('Helvetica')
              .text('No attendance recorded for this event.');
          }

          // Separator between events
          doc.moveDown(1.5);
          doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#f1f5f9').lineWidth(0.5).stroke();
          doc.moveDown(1.5);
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
