
-- Add is_active column to cotas
ALTER TABLE public.cotas ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT true;

-- Add 'ingresso' to listing_type enum
ALTER TYPE public.listing_type ADD VALUE 'ingresso';

-- Add quantity fields to listings for ingresso type
ALTER TABLE public.listings 
  ADD COLUMN quantity INTEGER DEFAULT NULL,
  ADD COLUMN access_description TEXT DEFAULT NULL;
