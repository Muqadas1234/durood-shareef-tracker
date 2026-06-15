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

    // 2. Get Attendees list
    const attendanceResult = await pool.query(
      `SELECT name, city, members, feedback, created_at 
       FROM public.event_attendance 
       WHERE event_id = $1 
       ORDER BY created_at ASC`,
      [id]
    );

    const attendees = attendanceResult.rows;
    const totalSubmissions = attendees.length;
    const totalAttendees = attendees.reduce((sum, r) => sum + (r.members || 1), 0);

    // 3. Generate PDF Buffer
    const pdfBuffer = await new Promise<Buffer>((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const buffers: Buffer[] = [];

      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        resolve(Buffer.concat(buffers));
      });
      doc.on('error', reject);

      // --- Title ---
      doc.fontSize(22).fillColor('#059669').text('Event Attendance Report', { align: 'center' });
      doc.moveDown(0.3);
      doc.fontSize(10).fillColor('#64748b').text(`Report Generated: ${new Date().toLocaleString()}`, { align: 'center' });
      doc.moveDown(1.5);

      // --- Event Information Block ---
      doc.fontSize(14).fillColor('#0f172a').text('Gathering Details', { underline: true });
      doc.moveDown(0.5);

      doc.fontSize(11).fillColor('#334155');
      doc.font('Helvetica-Bold').text(`Title: ${event.title}`);
      doc.font('Helvetica').text(`Date: ${new Date(event.event_date).toLocaleDateString()}`);
      doc.text(`Time: ${event.start_time} - ${event.end_time}`);
      doc.text(`Venue: ${event.venue}`);
      if (event.organizer) doc.text(`Organizer: ${event.organizer}`);
      if (event.contact_number) doc.text(`Contact: ${event.contact_number}`);
      if (event.description) {
        doc.moveDown(0.5);
        doc.fontSize(10).fillColor('#475569');
        doc.font('Helvetica-Oblique').text(`Description: ${event.description}`);
        doc.font('Helvetica');
      }
      doc.moveDown(1.5);

      // --- Attendance Summary ---
      doc.fontSize(14).fillColor('#0f172a').text('Attendance Summary', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(11).fillColor('#334155');
      doc.text(`Total Form Submissions: ${totalSubmissions}`);
      doc.text(`Total Physical Headcount (including family/guests): ${totalAttendees}`);
      doc.moveDown(2);

      // --- Attendance List Table ---
      doc.fontSize(14).fillColor('#0f172a').text('List of Attendees');
      doc.moveTo(50, doc.y + 5).lineTo(550, doc.y + 5).strokeColor('#e2e8f0').stroke();
      doc.moveDown(0.8);

      const startX = 50;
      let currentY = doc.y;

      // Headers
      doc.fontSize(9).fillColor('#64748b');
      doc.text('S.No', startX, currentY, { width: 30 });
      doc.text('Attendee Name', startX + 40, currentY, { width: 130 });
      doc.text('City', startX + 180, currentY, { width: 90 });
      doc.text('Guests', startX + 280, currentY, { width: 40, align: 'center' });
      doc.text('Feedback', startX + 330, currentY, { width: 170 });
      
      currentY += 15;
      doc.moveTo(startX, currentY).lineTo(550, currentY).strokeColor('#cbd5e1').stroke();
      currentY += 10;

      // Rows
      doc.fontSize(9).fillColor('#0f172a');
      attendees.forEach((attendee, index) => {
        if (currentY > 730) {
          doc.addPage();
          currentY = 50;
        }

        // Zebra striping background for row
        if (index % 2 === 0) {
          doc.rect(startX - 5, currentY - 3, 510, 15).fillColor('#f8fafc').fill();
          doc.fillColor('#0f172a'); // Reset fill color
        }

        doc.text((index + 1).toString(), startX, currentY, { width: 30 });
        doc.text(attendee.name, startX + 40, currentY, { width: 130, lineBreak: false });
        doc.text(attendee.city, startX + 180, currentY, { width: 90, lineBreak: false });
        doc.text((attendee.members || 1).toString(), startX + 280, currentY, { width: 40, align: 'center' });
        doc.text(attendee.feedback || '-', startX + 330, currentY, { width: 170 });

        currentY += 16;
      });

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
