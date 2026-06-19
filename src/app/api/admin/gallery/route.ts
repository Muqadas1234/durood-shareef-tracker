import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { withAdminLoginRequired } from '@/lib/auth-guards';

// GET all images for admin
async function listGalleryImagesHandler() {
  try {
    const query = `
      SELECT id, title, description, category, image_data, created_at
      FROM public.gallery_images
      ORDER BY created_at DESC
    `;
    const result = await pool.query(query);
    return NextResponse.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Error fetching gallery images:', err);
    return NextResponse.json({ success: false, error: 'Failed to fetch gallery images' }, { status: 500 });
  }
}

// POST a new image
async function createGalleryImageHandler(request: Request) {
  try {
    const body = await request.json();
    let { title, description, category, image_data } = body;

    if (!title || !category || !image_data) {
      return NextResponse.json({ success: false, error: 'Title, category, and image data are required' }, { status: 400 });
    }

    // Normalize category
    category = category.trim().toLowerCase();

    const query = `
      INSERT INTO public.gallery_images (title, description, category, image_data)
      VALUES ($1, $2, $3, $4)
      RETURNING id, title, category, created_at
    `;
    const values = [title, description || null, category, image_data];
    
    const result = await pool.query(query, values);

    return NextResponse.json({ success: true, data: result.rows[0], message: 'Image uploaded successfully' }, { status: 201 });
  } catch (err) {
    console.error('Error creating gallery image:', err);
    return NextResponse.json({ success: false, error: 'Failed to upload image' }, { status: 500 });
  }
}

// DELETE an image
async function deleteGalleryImageHandler(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Image ID is required' }, { status: 400 });
    }

    const result = await pool.query('DELETE FROM public.gallery_images WHERE id = $1 RETURNING id', [id]);
    
    if (result.rowCount === 0) {
      return NextResponse.json({ success: false, error: 'Image not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Image deleted successfully' });
  } catch (err) {
    console.error('Error deleting gallery image:', err);
    return NextResponse.json({ success: false, error: 'Failed to delete image' }, { status: 500 });
  }
}

export const GET = withAdminLoginRequired(listGalleryImagesHandler);
export const POST = withAdminLoginRequired(createGalleryImageHandler);
export const DELETE = withAdminLoginRequired(deleteGalleryImageHandler);
