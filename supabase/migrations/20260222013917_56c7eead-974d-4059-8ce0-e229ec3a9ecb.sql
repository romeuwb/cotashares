-- Allow authenticated users to add the 'owner' role to themselves
CREATE POLICY "Users can self-assign owner role"
ON public.user_roles
FOR INSERT
WITH CHECK (
  auth.uid() = user_id 
  AND role = 'owner'::app_role
);