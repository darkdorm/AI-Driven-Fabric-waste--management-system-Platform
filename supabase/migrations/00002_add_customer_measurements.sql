-- Create customer_measurements table
CREATE TABLE IF NOT EXISTS public.customer_measurements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  customer_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  
  -- Body measurements in centimeters
  bust_cm DECIMAL(5, 2),
  waist_cm DECIMAL(5, 2),
  hips_cm DECIMAL(5, 2),
  shoulder_width_cm DECIMAL(5, 2),
  sleeve_length_cm DECIMAL(5, 2),
  arm_hole_cm DECIMAL(5, 2),
  neck_cm DECIMAL(5, 2),
  
  -- Length measurements
  kurti_length_cm DECIMAL(5, 2),
  blouse_length_cm DECIMAL(5, 2),
  dress_length_cm DECIMAL(5, 2),
  skirt_length_cm DECIMAL(5, 2),
  
  -- Additional measurements
  front_neck_depth_cm DECIMAL(5, 2),
  back_neck_depth_cm DECIMAL(5, 2),
  wrist_cm DECIMAL(5, 2),
  
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create orders table to link customers with production
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.customer_measurements(id) ON DELETE CASCADE,
  garment_template_id UUID NOT NULL REFERENCES public.garment_templates(id) ON DELETE CASCADE,
  fabric_id UUID REFERENCES public.fabrics(id) ON DELETE SET NULL,
  
  garment_type TEXT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'pending',
  
  -- Design preferences
  design_notes TEXT,
  color_preference TEXT,
  pattern_preference TEXT,
  
  -- Dates
  order_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE,
  completion_date DATE,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_customer_measurements_user_id ON public.customer_measurements(user_id);
CREATE INDEX idx_customer_measurements_name ON public.customer_measurements(customer_name);
CREATE INDEX idx_orders_user_id ON public.orders(user_id);
CREATE INDEX idx_orders_customer_id ON public.orders(customer_id);
CREATE INDEX idx_orders_status ON public.orders(status);

-- Enable RLS
ALTER TABLE public.customer_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Customer measurements policies
CREATE POLICY "Admins have full access to customer measurements" ON customer_measurements
  FOR ALL TO authenticated USING (is_admin(auth.uid()));

CREATE POLICY "Users can view their own customer measurements" ON customer_measurements
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own customer measurements" ON customer_measurements
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own customer measurements" ON customer_measurements
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own customer measurements" ON customer_measurements
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Orders policies
CREATE POLICY "Admins have full access to orders" ON orders
  FOR ALL TO authenticated USING (is_admin(auth.uid()));

CREATE POLICY "Users can view their own orders" ON orders
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own orders" ON orders
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own orders" ON orders
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own orders" ON orders
  FOR DELETE TO authenticated USING (auth.uid() = user_id);