-- Create user_role enum
CREATE TYPE public.user_role AS ENUM ('user', 'admin');

-- Create fabric_type enum
CREATE TYPE public.fabric_type AS ENUM ('cotton', 'silk', 'synthetic', 'wool', 'linen', 'polyester', 'rayon', 'denim', 'chiffon', 'velvet', 'other');

-- Create garment_type enum
CREATE TYPE public.garment_type AS ENUM ('kurti', 'blouse', 'kidswear', 'dress', 'shirt', 'pants', 'skirt', 'saree', 'dupatta', 'other');

-- Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  phone TEXT,
  username TEXT UNIQUE,
  role public.user_role NOT NULL DEFAULT 'user'::public.user_role,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create fabrics table
CREATE TABLE IF NOT EXISTS public.fabrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  fabric_type public.fabric_type NOT NULL,
  color TEXT NOT NULL,
  pattern TEXT,
  length_meters DECIMAL(10, 2) NOT NULL,
  width_meters DECIMAL(10, 2) NOT NULL,
  client_name TEXT,
  notes TEXT,
  entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_available BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create garment_templates table
CREATE TABLE IF NOT EXISTS public.garment_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  garment_type public.garment_type NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  fabric_required_meters DECIMAL(10, 2) NOT NULL,
  min_width_meters DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create production_records table
CREATE TABLE IF NOT EXISTS public.production_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  fabric_id UUID NOT NULL REFERENCES public.fabrics(id) ON DELETE CASCADE,
  garment_template_id UUID NOT NULL REFERENCES public.garment_templates(id) ON DELETE CASCADE,
  quantity INT NOT NULL DEFAULT 1,
  fabric_used_meters DECIMAL(10, 2) NOT NULL,
  fabric_saved_meters DECIMAL(10, 2) DEFAULT 0,
  cost_reduction DECIMAL(10, 2) DEFAULT 0,
  production_date DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create weekly_reports table
CREATE TABLE IF NOT EXISTS public.weekly_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  week_start_date DATE NOT NULL,
  week_end_date DATE NOT NULL,
  total_fabric_available DECIMAL(10, 2) NOT NULL,
  total_fabric_used DECIMAL(10, 2) NOT NULL,
  total_fabric_saved DECIMAL(10, 2) NOT NULL,
  total_cost_reduction DECIMAL(10, 2) NOT NULL,
  garments_produced INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_fabrics_user_id ON public.fabrics(user_id);
CREATE INDEX idx_fabrics_is_available ON public.fabrics(is_available);
CREATE INDEX idx_production_records_user_id ON public.production_records(user_id);
CREATE INDEX idx_production_records_fabric_id ON public.production_records(fabric_id);
CREATE INDEX idx_weekly_reports_user_id ON public.weekly_reports(user_id);

-- Create helper function for admin check
CREATE OR REPLACE FUNCTION is_admin(uid uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = uid AND p.role = 'admin'::user_role
  );
$$;

-- Create trigger function for user sync
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  user_count int;
BEGIN
  SELECT COUNT(*) INTO user_count FROM profiles;
  -- Insert a profile synced with fields collected at signup
  INSERT INTO public.profiles (id, email, phone, username, role)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.phone,
    SPLIT_PART(NEW.email, '@', 1),
    CASE WHEN user_count = 0 THEN 'admin'::public.user_role ELSE 'user'::public.user_role END
  );
  RETURN NEW;
END;
$$;

-- Create trigger for auth user confirmation
DROP TRIGGER IF EXISTS on_auth_user_confirmed ON auth.users;
CREATE TRIGGER on_auth_user_confirmed
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  WHEN (OLD.confirmed_at IS NULL AND NEW.confirmed_at IS NOT NULL)
  EXECUTE FUNCTION handle_new_user();

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fabrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.garment_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.production_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_reports ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Admins have full access to profiles" ON profiles
  FOR ALL TO authenticated USING (is_admin(auth.uid()));

CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id)
  WITH CHECK (role IS NOT DISTINCT FROM (SELECT role FROM profiles WHERE id = auth.uid()));

-- Fabrics policies
CREATE POLICY "Admins have full access to fabrics" ON fabrics
  FOR ALL TO authenticated USING (is_admin(auth.uid()));

CREATE POLICY "Users can view their own fabrics" ON fabrics
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own fabrics" ON fabrics
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own fabrics" ON fabrics
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own fabrics" ON fabrics
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Garment templates policies (read-only for all authenticated users)
CREATE POLICY "All authenticated users can view garment templates" ON garment_templates
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage garment templates" ON garment_templates
  FOR ALL TO authenticated USING (is_admin(auth.uid()));

-- Production records policies
CREATE POLICY "Admins have full access to production records" ON production_records
  FOR ALL TO authenticated USING (is_admin(auth.uid()));

CREATE POLICY "Users can view their own production records" ON production_records
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own production records" ON production_records
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Weekly reports policies
CREATE POLICY "Admins have full access to weekly reports" ON weekly_reports
  FOR ALL TO authenticated USING (is_admin(auth.uid()));

CREATE POLICY "Users can view their own weekly reports" ON weekly_reports
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own weekly reports" ON weekly_reports
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Insert default garment templates
INSERT INTO public.garment_templates (garment_type, name, description, fabric_required_meters, min_width_meters) VALUES
  ('kurti', 'Standard Kurti', 'Traditional Indian kurti with standard fit', 2.5, 1.0),
  ('kurti', 'Long Kurti', 'Long length kurti for formal occasions', 3.0, 1.0),
  ('kurti', 'Short Kurti', 'Short casual kurti', 2.0, 1.0),
  ('blouse', 'Standard Blouse', 'Traditional blouse design', 1.0, 0.9),
  ('blouse', 'Designer Blouse', 'Designer blouse with intricate work', 1.2, 0.9),
  ('kidswear', 'Kids Dress (2-4 years)', 'Dress for toddlers', 1.5, 0.8),
  ('kidswear', 'Kids Dress (5-8 years)', 'Dress for young children', 2.0, 0.9),
  ('kidswear', 'Kids Shirt', 'Casual shirt for kids', 1.2, 0.8),
  ('dress', 'Casual Dress', 'Simple casual dress', 2.5, 1.2),
  ('dress', 'Formal Dress', 'Elegant formal dress', 3.5, 1.2),
  ('shirt', 'Men Shirt', 'Standard men shirt', 2.0, 1.4),
  ('pants', 'Casual Pants', 'Comfortable casual pants', 2.5, 1.4),
  ('skirt', 'A-Line Skirt', 'Classic A-line skirt', 1.5, 1.0),
  ('saree', 'Saree Blouse', 'Blouse piece for saree', 0.8, 0.9),
  ('dupatta', 'Dupatta', 'Traditional dupatta', 2.5, 1.0);

-- Create public_profiles view
CREATE VIEW public_profiles AS
  SELECT id, username, role FROM profiles;