
-- Add file support to messages table
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS file_url text;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS file_name text;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS file_type text;

-- Create storage bucket for chat documents
INSERT INTO storage.buckets (id, name, public) VALUES ('chat-documents', 'chat-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies: participants can upload/view files
CREATE POLICY "Chat participants upload files"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'chat-documents'
  AND auth.uid() IS NOT NULL
);

CREATE POLICY "Chat participants view files"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'chat-documents'
  AND auth.uid() IS NOT NULL
);
