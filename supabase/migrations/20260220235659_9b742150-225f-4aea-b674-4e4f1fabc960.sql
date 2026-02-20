
-- Fix cota_images RLS policies: change from RESTRICTIVE to PERMISSIVE
-- Drop all existing restrictive policies
DROP POLICY IF EXISTS "Anyone can view cota images" ON public.cota_images;
DROP POLICY IF EXISTS "Owners manage cota images" ON public.cota_images;
DROP POLICY IF EXISTS "Owners update cota images" ON public.cota_images;
DROP POLICY IF EXISTS "Owners delete cota images" ON public.cota_images;

-- Recreate as PERMISSIVE policies (default)
CREATE POLICY "Anyone can view cota images"
ON public.cota_images
FOR SELECT
USING (true);

CREATE POLICY "Owners manage cota images"
ON public.cota_images
FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM cotas WHERE cotas.id = cota_images.cota_id AND cotas.owner_id = auth.uid()
));

CREATE POLICY "Owners update cota images"
ON public.cota_images
FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM cotas WHERE cotas.id = cota_images.cota_id AND cotas.owner_id = auth.uid()
));

CREATE POLICY "Owners delete cota images"
ON public.cota_images
FOR DELETE
USING (EXISTS (
  SELECT 1 FROM cotas WHERE cotas.id = cota_images.cota_id AND cotas.owner_id = auth.uid()
));
