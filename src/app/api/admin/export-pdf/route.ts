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
