import { supabase } from './supabase';
import type {
  Profile,
  Fabric,
  GarmentTemplate,
  ProductionRecord,
  WeeklyReport,
  DashboardStats,
  CustomerMeasurement,
  Order,
} from '@/types/types';

// Profile APIs
export const getProfile = async (userId: string): Promise<Profile | null> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const getAllProfiles = async (): Promise<Profile[]> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const updateProfile = async (
  userId: string,
  updates: Partial<Profile>
): Promise<Profile | null> => {
  const { data, error } = await supabase
    .from('profiles')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

// Fabric APIs
export const getFabrics = async (userId: string): Promise<Fabric[]> => {
  const { data, error } = await supabase
    .from('fabrics')
    .select('*')
    .eq('user_id', userId)
    .order('entry_date', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const getAvailableFabrics = async (userId: string): Promise<Fabric[]> => {
  const { data, error } = await supabase
    .from('fabrics')
    .select('*')
    .eq('user_id', userId)
    .eq('is_available', true)
    .order('entry_date', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const getFabricById = async (fabricId: string): Promise<Fabric | null> => {
  const { data, error } = await supabase
    .from('fabrics')
    .select('*')
    .eq('id', fabricId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const createFabric = async (fabric: Omit<Fabric, 'id' | 'created_at' | 'updated_at'>): Promise<Fabric | null> => {
  const { data, error } = await supabase
    .from('fabrics')
    .insert(fabric)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const updateFabric = async (
  fabricId: string,
  updates: Partial<Fabric>
): Promise<Fabric | null> => {
  const { data, error } = await supabase
    .from('fabrics')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', fabricId)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const deleteFabric = async (fabricId: string): Promise<void> => {
  const { error } = await supabase
    .from('fabrics')
    .delete()
    .eq('id', fabricId);

  if (error) throw error;
};

// Garment Template APIs
export const getGarmentTemplates = async (): Promise<GarmentTemplate[]> => {
  const { data, error } = await supabase
    .from('garment_templates')
    .select('*')
    .order('garment_type', { ascending: true });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const getGarmentTemplateById = async (templateId: string): Promise<GarmentTemplate | null> => {
  const { data, error } = await supabase
    .from('garment_templates')
    .select('*')
    .eq('id', templateId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

// Production Record APIs
export const getProductionRecords = async (userId: string): Promise<ProductionRecord[]> => {
  const { data, error } = await supabase
    .from('production_records')
    .select('*')
    .eq('user_id', userId)
    .order('production_date', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const createProductionRecord = async (
  record: Omit<ProductionRecord, 'id' | 'created_at'>
): Promise<ProductionRecord | null> => {
  const { data, error } = await supabase
    .from('production_records')
    .insert(record)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

// Weekly Report APIs
export const getWeeklyReports = async (userId: string): Promise<WeeklyReport[]> => {
  const { data, error } = await supabase
    .from('weekly_reports')
    .select('*')
    .eq('user_id', userId)
    .order('week_start_date', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const createWeeklyReport = async (
  report: Omit<WeeklyReport, 'id' | 'created_at'>
): Promise<WeeklyReport | null> => {
  const { data, error } = await supabase
    .from('weekly_reports')
    .insert(report)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

// Dashboard Stats API
export const getDashboardStats = async (userId: string): Promise<DashboardStats> => {
  const [fabrics, productionRecords] = await Promise.all([
    getFabrics(userId),
    getProductionRecords(userId),
  ]);

  const availableFabrics = fabrics.filter(f => f.is_available);
  const totalFabricMeters = availableFabrics.reduce(
    (sum, f) => sum + (f.length_meters * f.width_meters),
    0
  );

  const fabricSaved = productionRecords.reduce(
    (sum, r) => sum + (r.fabric_saved_meters || 0),
    0
  );

  const costReduction = productionRecords.reduce(
    (sum, r) => sum + (r.cost_reduction || 0),
    0
  );

  const garmentsProduced = productionRecords.reduce(
    (sum, r) => sum + r.quantity,
    0
  );

  return {
    totalFabrics: fabrics.length,
    availableFabrics: availableFabrics.length,
    totalFabricMeters,
    garmentsProduced,
    fabricSaved,
    costReduction,
  };
};

// Customer Measurement APIs
export const getCustomerMeasurements = async (userId: string): Promise<CustomerMeasurement[]> => {
  const { data, error } = await supabase
    .from('customer_measurements')
    .select('*')
    .eq('user_id', userId)
    .order('customer_name', { ascending: true });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const getCustomerMeasurementById = async (customerId: string): Promise<CustomerMeasurement | null> => {
  const { data, error } = await supabase
    .from('customer_measurements')
    .select('*')
    .eq('id', customerId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const createCustomerMeasurement = async (
  measurement: Omit<CustomerMeasurement, 'id' | 'created_at' | 'updated_at'>
): Promise<CustomerMeasurement | null> => {
  const { data, error } = await supabase
    .from('customer_measurements')
    .insert(measurement)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const updateCustomerMeasurement = async (
  customerId: string,
  updates: Partial<CustomerMeasurement>
): Promise<CustomerMeasurement | null> => {
  const { data, error } = await supabase
    .from('customer_measurements')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', customerId)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const deleteCustomerMeasurement = async (customerId: string): Promise<void> => {
  const { error } = await supabase
    .from('customer_measurements')
    .delete()
    .eq('id', customerId);

  if (error) throw error;
};

// Order APIs
export const getOrders = async (userId: string): Promise<Order[]> => {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('user_id', userId)
    .order('order_date', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const getOrderById = async (orderId: string): Promise<Order | null> => {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const createOrder = async (
  order: Omit<Order, 'id' | 'created_at' | 'updated_at'>
): Promise<Order | null> => {
  const { data, error } = await supabase
    .from('orders')
    .insert(order)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const updateOrder = async (
  orderId: string,
  updates: Partial<Order>
): Promise<Order | null> => {
  const { data, error } = await supabase
    .from('orders')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', orderId)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const deleteOrder = async (orderId: string): Promise<void> => {
  const { error } = await supabase
    .from('orders')
    .delete()
    .eq('id', orderId);

  if (error) throw error;
};
