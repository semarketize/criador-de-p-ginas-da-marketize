
-- RLS policies for page-assets storage bucket
CREATE POLICY "Authenticated users can upload to page-assets"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'page-assets');

CREATE POLICY "Authenticated users can update their uploads in page-assets"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'page-assets' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Anyone can view page-assets"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'page-assets');

CREATE POLICY "Users can delete their own uploads in page-assets"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'page-assets' AND (storage.foldername(name))[1] = auth.uid()::text);
