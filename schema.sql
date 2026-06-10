-- Global Durood Tracker Database Schema
-- Run this script in your PostgreSQL editor or client (such as pgAdmin or psql) to set up the database.

-- 1. Create the durood_entries table
CREATE TABLE IF NOT EXISTS public.durood_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    count INTEGER NOT NULL CHECK (count > 0 AND count <= 100000), -- Allow up to 100k Durood per submission
    country TEXT NOT NULL,
    city TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- 2. Create Performance Indexes for calculations and aggregations
CREATE INDEX IF NOT EXISTS idx_durood_entries_country ON public.durood_entries(country);
CREATE INDEX IF NOT EXISTS idx_durood_entries_city ON public.durood_entries(city);
CREATE INDEX IF NOT EXISTS idx_durood_entries_created_at ON public.durood_entries(created_at DESC);

-- 3. Create Aggregated Views for fast dashboard queries
-- Global Summary View
CREATE OR REPLACE VIEW public.durood_summary AS
SELECT 
    COALESCE(SUM(count), 0)::bigint AS total_count,
    COUNT(id)::bigint AS total_submissions
FROM public.durood_entries;

-- Country Summary View
CREATE OR REPLACE VIEW public.country_summary AS
SELECT 
    country,
    SUM(count)::bigint AS total_count,
    COUNT(id)::bigint AS submissions
FROM public.durood_entries
GROUP BY country
ORDER BY total_count DESC;

-- City Summary View
CREATE OR REPLACE VIEW public.city_summary AS
SELECT 
    city,
    country,
    SUM(count)::bigint AS total_count,
    COUNT(id)::bigint AS submissions
FROM public.durood_entries
GROUP BY city, country
ORDER BY total_count DESC;

-- Leaderboard Summary View (Top Reciters grouped by name/location)
CREATE OR REPLACE VIEW public.leaderboard_summary AS
SELECT 
    name,
    country,
    city,
    SUM(count)::bigint AS total_count,
    MAX(created_at) AS last_active
FROM public.durood_entries
GROUP BY name, country, city
ORDER BY total_count DESC
LIMIT 50;
