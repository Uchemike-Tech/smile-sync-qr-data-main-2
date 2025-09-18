-- Make passport-images bucket public so images can be accessed via public URLs
UPDATE storage.buckets 
SET public = true 
WHERE id = 'passport-images';

-- Ensure there are proper RLS policies for public access to passport images
CREATE POLICY "Public access to passport images" ON storage.objects
FOR SELECT
USING (bucket_id = 'passport-images');

-- Allow public access to view passport images
CREATE POLICY "Anyone can view passport images" ON storage.objects
FOR SELECT
USING (bucket_id = 'passport-images');