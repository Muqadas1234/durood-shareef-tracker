import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { withAdminLoginRequired } from '@/lib/auth-guards';
import PDFDocument from 'pdfkit';

async function exportEventAttendancePdfHandler(
  request: Request,
  context: { params: Record<string, string>; user: any }
) {
  const { id } = context.params;

  try {
    // 1. Get Event Details
    const eventResult = await pool.query(
      `SELECT title, description, event_date, start_time, end_time, venue, organizer, contact_number 
       FROM public.events WHERE id = $1`,
      [id]
    );

    if (eventResult.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
    }

    const event = eventResult.rows[0];

    // 2. Get attendance totals (no individual details needed)
    const attendanceResult = await pool.query(
      `SELECT 
         COUNT(*)::int as total_submissions, 
         COALESCE(SUM(COALESCE(members, 1)), 0)::int as total_attendees
       FROM public.event_attendance 
       WHERE event_id = $1`,
      [id]
    );

    const totalSubmissions = attendanceResult.rows[0]?.total_submissions || 0;
    const totalAttendees = attendanceResult.rows[0]?.total_attendees || 0;

    // 3. Generate PDF Buffer
    const pdfBuffer = await new Promise<Buffer>((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const buffers: Buffer[] = [];

      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        resolve(Buffer.concat(buffers));
      });
      doc.on('error', reject);

      const pageWidth = doc.page.width - 100; // 50 margin each side

      // ═══════════════════════════════════════════
      // HEADER
      // ═══════════════════════════════════════════
      doc.fontSize(24).fillColor('#059669').font('Helvetica-Bold')
        .text('Event Attendance Report', { align: 'center' });
      doc.moveDown(0.3);
      doc.fontSize(10).fillColor('#94a3b8').font('Helvetica')
        .text(`Report Generated: ${new Date().toLocaleString('en-PK', { timeZone: 'Asia/Karachi' })}`, { align: 'center' });
      
      // Divider line
      doc.moveDown(1);
      doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor('#e2e8f0').lineWidth(1).stroke();
      doc.moveDown(1.5);

      // ═══════════════════════════════════════════
      // TOTAL ATTENDANCE — Big prominent number
      // ═══════════════════════════════════════════
      doc.fontSize(13).fillColor('#64748b').font('Helvetica')
        .text('TOTAL PEOPLE ATTENDED', { align: 'center' });
      doc.moveDown(0.4);

      doc.fontSize(72).fillColor('#059669').font('Helvetica-Bold')
        .text(totalAttendees.toString(), { align: 'center' });
      doc.moveDown(0.2);

      doc.fontSize(12).fillColor('#94a3b8').font('Helvetica')
        .text('people', { align: 'center' });
      doc.moveDown(1.2);

      // ═══════════════════════════════════════════
      // SUBMISSION BREAKDOWN BOX
      // ═══════════════════════════════════════════
      const boxY = doc.y;
      const boxX = 120;
      const boxW = pageWidth - 140;
      const boxH = 70;

      // Draw rounded box background
      doc.roundedRect(boxX, boxY, boxW, boxH, 8).fillColor('#f0fdf4').fill();
      doc.roundedRect(boxX, boxY, boxW, boxH, 8).strokeColor('#bbf7d0').lineWidth(1).stroke();

      // Box content
      doc.fontSize(10).fillColor('#64748b').font('Helvetica')
        .text('FORM SUBMISSIONS', boxX, boxY + 15, { width: boxW, align: 'center' });
      doc.fontSize(28).fillColor('#0a3a2f').font('Helvetica-Bold')
        .text(totalSubmissions.toString(), boxX, boxY + 32, { width: boxW, align: 'center' });

      doc.y = boxY + boxH + 20;

      // Explanation text
      doc.fontSize(9).fillColor('#94a3b8').font('Helvetica')
        .text(
          `${totalSubmissions} ${totalSubmissions === 1 ? 'person' : 'people'} submitted the attendance form, reporting a combined total of ${totalAttendees} attendees (including family members and guests).`,
          { align: 'center' }
        );

      // ═══════════════════════════════════════════
      // DIVIDER
      // ═══════════════════════════════════════════
      doc.moveDown(2);
      doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor('#e2e8f0').lineWidth(1).stroke();
      doc.moveDown(1.5);

      // ═══════════════════════════════════════════
      // ABOUT THIS EVENT (at the bottom)
      // ═══════════════════════════════════════════
      doc.fontSize(14).fillColor('#0f172a').font('Helvetica-Bold')
        .text('About This Event');
      doc.moveDown(0.3);
      doc.moveTo(50, doc.y).lineTo(200, doc.y).strokeColor('#059669').lineWidth(2).stroke();
      doc.moveDown(0.8);

      // Event details as labeled rows
      const drawField = (label: string, value: string) => {
        doc.fontSize(9).fillColor('#94a3b8').font('Helvetica-Bold').text(label.toUpperCase());
        doc.fontSize(11).fillColor('#1e293b').font('Helvetica').text(value);
        doc.moveDown(0.5);
      };

      drawField('Event Title', event.title);
      
      const eventDate = new Date(event.event_date);
      drawField('Date', eventDate.toLocaleDateString('en-GB', { 
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' 
      }));

      drawField('Time', `${event.start_time} — ${event.end_time}`);
      drawField('Venue', event.venue);

      if (event.organizer) {
        drawField('Organizer', event.organizer);
      }
      if (event.contact_number) {
        drawField('Contact', event.contact_number);
      }
      if (event.description) {
        doc.moveDown(0.3);
        doc.fontSize(9).fillColor('#94a3b8').font('Helvetica-Bold').text('DESCRIPTION');
        doc.fontSize(10).fillColor('#475569').font('Helvetica').text(event.description);
      }

      // ═══════════════════════════════════════════
      // FOOTER
      // ═══════════════════════════════════════════
      doc.moveDown(2);
      doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor('#f1f5f9').lineWidth(0.5).stroke();
      doc.moveDown(0.5);
      doc.fontSize(8).fillColor('#cbd5e1').font('Helvetica')
        .text('Durood Shareef Tracker — Event Attendance Report', { align: 'center' });

      // End document
      doc.end();
    });

    const safeTitle = event.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    return new NextResponse(pdfBuffer as any, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="attendance_${safeTitle}.pdf"`
      }
    });

  } catch (err: any) {
    console.error('Error exporting event attendance PDF:', err);
    return NextResponse.json({ success: false, error: 'Failed to export attendance PDF' }, { status: 500 });
  }
}

export const GET = withAdminLoginRequired(exportEventAttendancePdfHandler);

