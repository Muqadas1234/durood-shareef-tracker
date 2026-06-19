const fs = require('fs');
const env = fs.readFileSync('.env.local', 'utf8').split('\n').find(line => line.startsWith('DATABASE_URL=')).split('=')[1].trim();

const { Pool } = require('pg');
const pool = new Pool({
  connectionString: env,
  ssl: { rejectUnauthorized: false }
});

async function runMigration() {
  try {
    console.log('Connecting to database...');
    
    // Create gallery_images table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS public.gallery_images (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          image_data TEXT NOT NULL,
          title VARCHAR(255) NOT NULL,
          description TEXT,
          category VARCHAR(255) NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);
    
    // Add index on category for faster grouping
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_gallery_images_category ON public.gallery_images(category);
    `);
    
    console.log('Successfully created gallery_images table and indexes.');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    await pool.end();
  }
}

runMigration();
