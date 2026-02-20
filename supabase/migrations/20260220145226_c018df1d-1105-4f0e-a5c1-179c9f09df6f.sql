
-- Create storage bucket for cota images
INSERT INTO storage.buckets (id, name, public)
VALUES ('cota-images', 'cota-images', true);

-- Anyone can view cota images (public bucket)
CREATE POLICY "Public read access for cota images"
ON storage.objects FOR SELECT
USING (bucket_id = 'cota-images');

-- Authenticated users can upload images to their own cota folder
CREATE POLICY "Owners upload cota images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'cota-images'
  AND EXISTS (
    SELECT 1 FROM public.cotas
    WHERE cotas.id::text = (storage.foldername(name))[1]
    AND cotas.owner_id = auth.uid()
  )
);

-- Owners can delete their own cota images
CREATE POLICY "Owners delete cota images"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'cota-images'
  AND EXISTS (
    SELECT 1 FROM public.cotas
    WHERE cotas.id::text = (storage.foldername(name))[1]
    AND cotas.owner_id = auth.uid()
  )
);
