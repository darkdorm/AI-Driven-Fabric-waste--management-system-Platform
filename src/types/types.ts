export type UserRole = 'user' | 'admin';

export type FabricType = 
  | 'cotton' 
  | 'silk' 
  | 'synthetic' 
  | 'wool' 
  | 'linen' 
  | 'polyester' 
  | 'rayon' 
  | 'denim' 
  | 'chiffon' 
  | 'velvet' 
  | 'other';

export type GarmentType = 
  | 'kurti' 
  | 'blouse' 
  | 'kidswear' 
  | 'dress' 
  | 'shirt' 
  | 'pants' 
  | 'skirt' 
  | 'saree' 
  | 'dupatta' 
  | 'other';

export interface Profile {
  id: string;
  email: string | null;
  phone: string | null;
  username: string | null;
  role: UserRole;
  tutorial_completed?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Fabric {
  id: string;
  user_id: string;
  fabric_type: FabricType;
  color: string;
  pattern: string | null;
  length_meters: number;
  width_meters: number;
  client_name: string | null;
  notes: string | null;
  entry_date: string;
  is_available: boolean;
  image_url: string | null;
  ai_analyzed: boolean;
  ai_dimensions: string | null;
  ai_shape_description: string | null;
  ai_confidence: number | null;
  created_at: string;
  updated_at: string;
}

export interface AIGarmentVisualization {
  id: string;
  user_id: string;
  garment_type: string;
  fabric_ids: string[];
  prompt: string;
  generated_image_url: string;
  created_at: string;
}

export interface GarmentTemplate {
  id: string;
  garment_type: GarmentType;
  name: string;
  description: string | null;
  fabric_required_meters: number;
  min_width_meters: number;
  created_at: string;
}

export interface ProductionRecord {
  id: string;
  user_id: string;
  fabric_id: string;
  garment_template_id: string;
  quantity: number;
  fabric_used_meters: number;
  fabric_saved_meters: number;
  cost_reduction: number;
  production_date: string;
  notes: string | null;
  created_at: string;
}

export interface WeeklyReport {
  id: string;
  user_id: string;
  week_start_date: string;
  week_end_date: string;
  total_fabric_available: number;
  total_fabric_used: number;
  total_fabric_saved: number;
  total_cost_reduction: number;
  garments_produced: number;
  created_at: string;
}

export interface FabricRecommendation {
  fabric: Fabric;
  template: GarmentTemplate;
  quantity: number;
  fabricUsed: number;
  fabricRemaining: number;
  wastePercentage: number;
}

export interface DashboardStats {
  totalFabrics: number;
  availableFabrics: number;
  totalFabricMeters: number;
  garmentsProduced: number;
  fabricSaved: number;
  costReduction: number;
}

export interface CustomerMeasurement {
  id: string;
  user_id: string;
  customer_name: string;
  phone: string | null;
  email: string | null;
  
  // Body measurements in centimeters
  bust_cm: number | null;
  waist_cm: number | null;
  hips_cm: number | null;
  shoulder_width_cm: number | null;
  sleeve_length_cm: number | null;
  arm_hole_cm: number | null;
  neck_cm: number | null;
  
  // Length measurements
  kurti_length_cm: number | null;
  blouse_length_cm: number | null;
  dress_length_cm: number | null;
  skirt_length_cm: number | null;
  
  // Additional measurements
  front_neck_depth_cm: number | null;
  back_neck_depth_cm: number | null;
  wrist_cm: number | null;
  
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  user_id: string;
  customer_id: string;
  garment_template_id: string;
  fabric_id: string | null;
  garment_type: string;
  quantity: number;
  status: string;
  design_notes: string | null;
  color_preference: string | null;
  pattern_preference: string | null;
  order_date: string;
  due_date: string | null;
  completion_date: string | null;
  created_at: string;
  updated_at: string;
}
