import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { withAdminLoginRequired } from '@/lib/auth-guards';
import { SessionPayload } from '@/lib/auth-helpers';

/**
 * GET /api/admin/data
 * Fetches all recitation entries with pagination and optional filters.
 * If ?export=csv is passed, returns a CSV file response instead.
 */
async function listDataHandler(
  request: Request,
  context: { params: Record<string, string>; user: SessionPayload }
) {
  try {
    const { searchParams } = new URL(request.url);
    const exportFormat = searchParams.get('export');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const offset = (page - 1) * limit;

    // Filters
    const country = searchParams.get('country');
    const city = searchParams.get('city');
    const name = searchParams.get('name');

    let baseQuery = `FROM public.durood_entries WHERE 1=1`;
    const queryParams: any[] = [];
    let paramIndex = 1;

    if (country) {
      baseQuery += ` AND country = $${paramIndex++}`;
      queryParams.push(country);
    }
    if (city) {
      baseQuery += ` AND city = $${paramIndex++}`;
      queryParams.push(city);
    }
    if (name) {
      baseQuery += ` AND name ILIKE $${paramIndex++}`;
      queryParams.push(`%${name}%`);
    }



    // Normal Pagination Response
    const countQuery = `SELECT COUNT(*) ${baseQuery}`;
    const totalResult = await pool.query(countQuery, queryParams);
    const totalCount = parseInt(totalResult.rows[0].count, 10);

    const dataQuery = `
      SELECT id, name, count, country, city, created_at 
      ${baseQuery} 
      ORDER BY created_at DESC 
      LIMIT $${paramIndex++} OFFSET $${paramIndex++}
    `;
    const dataResult = await pool.query(dataQuery, [...queryParams, limit, offset]);

    return NextResponse.json({
      success: true,
      data: dataResult.rows,
      pagination: {
        total: totalCount,
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit)
      }
    });

  } catch (err: unknown) {
    console.error('Admin list data error:', err);
    return NextResponse.json({ success: false, error: 'Failed to retrieve data' }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/data
 * Handles deleting single entry, bulk by country/city, or purging all.
 */
async function deleteDataHandler(
  request: Request,
  context: { params: Record<string, string>; user: SessionPayload }
) {
  try {
    const body = await request.json();
    const { action } = body;

    if (!action) {
      return NextResponse.json({ success: false, error: 'Missing action parameter' }, { status: 400 });
    }

    if (action === 'delete-single') {
      const { entryId } = body;
      if (!entryId) return NextResponse.json({ success: false, error: 'Missing entryId' }, { status: 400 });
      
      await pool.query('DELETE FROM public.durood_entries WHERE id = $1', [entryId]);
      return NextResponse.json({ success: true, message: 'Entry deleted successfully' });
    }

    if (action === 'delete-filtered') {
      const { country, city } = body;
      if (!country) return NextResponse.json({ success: false, error: 'Missing country for filtered delete' }, { status: 400 });

      let query = 'DELETE FROM public.durood_entries WHERE country = $1';
      const params: any[] = [country];

      if (city) {
        query += ' AND city = $2';
        params.push(city);
      }

      const result = await pool.query(query, params);
      return NextResponse.json({ 
        success: true, 
        message: `Deleted ${result.rowCount} entries for ${city ? city + ', ' : ''}${country}`
      });
    }

    if (action === 'delete-all') {
      const { confirmText } = body;
      if (confirmText !== 'DELETE ALL') {
        return NextResponse.json({ success: false, error: 'Invalid confirmation text' }, { status: 400 });
      }

      const result = await pool.query('DELETE FROM public.durood_entries');
      return NextResponse.json({ 
        success: true, 
        message: `Completely purged all ${result.rowCount} data entries from database.`
      });
    }

    return NextResponse.json({ success: false, error: 'Invalid action parameter' }, { status: 400 });

  } catch (err: unknown) {
    console.error('Admin delete data error:', err);
    return NextResponse.json({ success: false, error: 'Failed to delete data' }, { status: 500 });
  }
}

export const GET = withAdminLoginRequired(listDataHandler);
export const DELETE = withAdminLoginRequired(deleteDataHandler);
