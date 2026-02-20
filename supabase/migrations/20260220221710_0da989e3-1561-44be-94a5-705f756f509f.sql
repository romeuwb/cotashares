-- Add virtual_tour_url column to cotas table
ALTER TABLE public.cotas ADD COLUMN IF NOT EXISTS virtual_tour_url TEXT DEFAULT NULL;
