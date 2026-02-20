
-- Allow owners to update their cota images
CREATE POLICY "Owners update cota images"
ON public.cota_images
FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM cotas WHERE cotas.id = cota_images.cota_id AND cotas.owner_id = auth.uid()
));

-- Allow owners to delete their cota images
CREATE POLICY "Owners delete cota images"
ON public.cota_images
FOR DELETE
USING (EXISTS (
  SELECT 1 FROM cotas WHERE cotas.id = cota_images.cota_id AND cotas.owner_id = auth.uid()
));
