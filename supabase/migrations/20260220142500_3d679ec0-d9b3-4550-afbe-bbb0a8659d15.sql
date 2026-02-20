-- Allow any authenticated user to insert resorts (owners registering their properties)
CREATE POLICY "Authenticated users can create resorts"
ON public.resorts
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Prevent duplicate resorts: same name + location + state
CREATE UNIQUE INDEX idx_resorts_unique_name_location_state 
ON public.resorts (lower(name), lower(location), lower(state));