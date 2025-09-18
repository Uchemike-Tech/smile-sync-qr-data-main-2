-- Add passport image URL field to patients table
ALTER TABLE public.patients 
ADD COLUMN passport_image_url TEXT;

-- Create storage bucket for passport images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('passport-images', 'passport-images', false);

-- Create RLS policies for passport images storage
CREATE POLICY "Users can view passport images" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'passport-images');

CREATE POLICY "Users can upload passport images" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'passport-images' AND (storage.foldername(name))[1] != '');

CREATE POLICY "Users can update passport images" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'passport-images')
WITH CHECK (bucket_id = 'passport-images');

CREATE POLICY "Users can delete passport images" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'passport-images');