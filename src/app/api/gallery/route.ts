import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

export async function GET() {
  try {
    const query = `
      SELECT id, title, description, category, image_data, created_at
      FROM public.gallery_images
      ORDER BY created_at DESC
    `;
    const result = await pool.query(query);
    
    return NextResponse.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Error fetching public gallery images:', err);
    return NextResponse.json({ success: false, error: 'Failed to fetch gallery images' }, { status: 500 });
  }
}
