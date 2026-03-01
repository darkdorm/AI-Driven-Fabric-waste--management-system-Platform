-- Add AI analysis fields to fabrics table
ALTER TABLE fabrics
ADD COLUMN IF NOT EXISTS image_url TEXT,
ADD COLUMN IF NOT EXISTS ai_analyzed BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS ai_dimensions TEXT,
ADD COLUMN IF NOT EXISTS ai_shape_description TEXT,
ADD COLUMN IF NOT EXISTS ai_confidence DECIMAL(3,2);

-- Create table for AI garment visualizations
CREATE TABLE IF NOT EXISTS ai_garment_visualizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  garment_type TEXT NOT NULL,
  fabric_ids UUID[] NOT NULL,
  prompt TEXT NOT NULL,
  generated_image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS policies for ai_garment_visualizations
ALTER TABLE ai_garment_visualizations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own visualizations"
  ON ai_garment_visualizations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own visualizations"
  ON ai_garment_visualizations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own visualizations"
  ON ai_garment_visualizations FOR DELETE
  USING (auth.uid() = user_id);

-- Create storage bucket for fabric images
INSERT INTO storage.buckets (id, name, public)
VALUES ('fabric-images', 'fabric-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for fabric images
CREATE POLICY "Anyone can view fabric images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'fabric-images');

CREATE POLICY "Authenticated users can upload fabric images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'fabric-images' 
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "Users can delete their own fabric images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'fabric-images' 
    AND auth.role() = 'authenticated'
  );