
-- Add latitude and longitude columns to resorts
ALTER TABLE public.resorts 
ADD COLUMN latitude DOUBLE PRECISION,
ADD COLUMN longitude DOUBLE PRECISION;

-- Seed coordinates for mock/future resorts
COMMENT ON COLUMN public.resorts.latitude IS 'Latitude do resort para geolocalização';
COMMENT ON COLUMN public.resorts.longitude IS 'Longitude do resort para geolocalização';
