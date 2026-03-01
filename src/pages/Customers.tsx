import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { 
  getCustomerMeasurements, 
  createCustomerMeasurement, 
  updateCustomerMeasurement, 
  deleteCustomerMeasurement 
} from '@/db/api';
import type { CustomerMeasurement } from '@/types/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2, Users, Ruler } from 'lucide-react';

export default function Customers() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [customers, setCustomers] = useState<CustomerMeasurement[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerMeasurement | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    customer_name: '',
    phone: '',
    email: '',
    bust_cm: '',
    waist_cm: '',
    hips_cm: '',
    shoulder_width_cm: '',
    sleeve_length_cm: '',
    arm_hole_cm: '',
    neck_cm: '',
    kurti_length_cm: '',
    blouse_length_cm: '',
    dress_length_cm: '',
    skirt_length_cm: '',
    front_neck_depth_cm: '',
    back_neck_depth_cm: '',
    wrist_cm: '',
    notes: '',
  });

  useEffect(() => {
    if (!user) return;
    loadCustomers();
  }, [user]);

  const loadCustomers = async () => {
    if (!user) return;
    try {
      const data = await getCustomerMeasurements(user.id);
      setCustomers(data);
    } catch (error) {
      console.error('Error loading customers:', error);
      toast({
        title: 'Error',
        description: 'Failed to load customers',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const customerData = {
        user_id: user.id,
        customer_name: formData.customer_name,
        phone: formData.phone || null,
        email: formData.email || null,
        bust_cm: formData.bust_cm ? parseFloat(formData.bust_cm) : null,
        waist_cm: formData.waist_cm ? parseFloat(formData.waist_cm) : null,
        hips_cm: formData.hips_cm ? parseFloat(formData.hips_cm) : null,
        shoulder_width_cm: formData.shoulder_width_cm ? parseFloat(formData.shoulder_width_cm) : null,
        sleeve_length_cm: formData.sleeve_length_cm ? parseFloat(formData.sleeve_length_cm) : null,
        arm_hole_cm: formData.arm_hole_cm ? parseFloat(formData.arm_hole_cm) : null,
        neck_cm: formData.neck_cm ? parseFloat(formData.neck_cm) : null,
        kurti_length_cm: formData.kurti_length_cm ? parseFloat(formData.kurti_length_cm) : null,
        blouse_length_cm: formData.blouse_length_cm ? parseFloat(formData.blouse_length_cm) : null,
        dress_length_cm: formData.dress_length_cm ? parseFloat(formData.dress_length_cm) : null,
        skirt_length_cm: formData.skirt_length_cm ? parseFloat(formData.skirt_length_cm) : null,
        front_neck_depth_cm: formData.front_neck_depth_cm ? parseFloat(formData.front_neck_depth_cm) : null,
        back_neck_depth_cm: formData.back_neck_depth_cm ? parseFloat(formData.back_neck_depth_cm) : null,
        wrist_cm: formData.wrist_cm ? parseFloat(formData.wrist_cm) : null,
        notes: formData.notes || null,
      };

      if (editingCustomer) {
        await updateCustomerMeasurement(editingCustomer.id, customerData);
        toast({
          title: 'Success',
          description: 'Customer updated successfully',
        });
      } else {
        await createCustomerMeasurement(customerData);
        toast({
          title: 'Success',
          description: 'Customer added successfully',
        });
      }

      setDialogOpen(false);
      resetForm();
      loadCustomers();
    } catch (error) {
      console.error('Error saving customer:', error);
      toast({
        title: 'Error',
        description: 'Failed to save customer',
        variant: 'destructive',
      });
    }
  };

  const handleEdit = (customer: CustomerMeasurement) => {
    setEditingCustomer(customer);
    setFormData({
      customer_name: customer.customer_name,
      phone: customer.phone || '',
      email: customer.email || '',
      bust_cm: customer.bust_cm?.toString() || '',
      waist_cm: customer.waist_cm?.toString() || '',
      hips_cm: customer.hips_cm?.toString() || '',
      shoulder_width_cm: customer.shoulder_width_cm?.toString() || '',
      sleeve_length_cm: customer.sleeve_length_cm?.toString() || '',
      arm_hole_cm: customer.arm_hole_cm?.toString() || '',
      neck_cm: customer.neck_cm?.toString() || '',
      kurti_length_cm: customer.kurti_length_cm?.toString() || '',
      blouse_length_cm: customer.blouse_length_cm?.toString() || '',
      dress_length_cm: customer.dress_length_cm?.toString() || '',
      skirt_length_cm: customer.skirt_length_cm?.toString() || '',
      front_neck_depth_cm: customer.front_neck_depth_cm?.toString() || '',
      back_neck_depth_cm: customer.back_neck_depth_cm?.toString() || '',
      wrist_cm: customer.wrist_cm?.toString() || '',
      notes: customer.notes || '',
    });
    setDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!customerToDelete) return;

    try {
      await deleteCustomerMeasurement(customerToDelete);
      toast({
        title: 'Success',
        description: 'Customer deleted successfully',
      });
      setDeleteDialogOpen(false);
      setCustomerToDelete(null);
      loadCustomers();
    } catch (error) {
      console.error('Error deleting customer:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete customer',
        variant: 'destructive',
      });
    }
  };

  const resetForm = () => {
    setEditingCustomer(null);
    setFormData({
      customer_name: '',
      phone: '',
      email: '',
      bust_cm: '',
      waist_cm: '',
      hips_cm: '',
      shoulder_width_cm: '',
      sleeve_length_cm: '',
      arm_hole_cm: '',
      neck_cm: '',
      kurti_length_cm: '',
      blouse_length_cm: '',
      dress_length_cm: '',
      skirt_length_cm: '',
      front_neck_depth_cm: '',
      back_neck_depth_cm: '',
      wrist_cm: '',
      notes: '',
    });
  };

  if (loading) {
    return (
      <div className="section-modern mesh-gradient min-h-screen scroll-modern">
        <Skeleton className="h-8 w-64 bg-muted" />
        <div className="bento-grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-64 bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="section-modern mesh-gradient min-h-screen scroll-modern">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-display gradient-text sparkle text-modern">Customer Measurements</h1>
          <p className="text-muted-foreground mt-1 text-lg fade-in delay-100">
            Manage customer profiles and body measurements
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="btn-modern rounded-modern hover-glow">
              <Plus className="w-4 h-4 mr-2" />
              Add Customer
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingCustomer ? 'Edit Customer' : 'Add New Customer'}</DialogTitle>
              <DialogDescription>
                Enter customer details and body measurements (all measurements in centimeters)
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="basic">Basic Info</TabsTrigger>
                  <TabsTrigger value="body">Body Measurements</TabsTrigger>
                  <TabsTrigger value="length">Length Measurements</TabsTrigger>
                </TabsList>

                <TabsContent value="basic" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2 col-span-2">
                      <Label htmlFor="customer_name">Customer Name *</Label>
                      <Input
                        id="customer_name"
                        value={formData.customer_name}
                        onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                        placeholder="Full name"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+1234567890"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="customer@example.com"
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="body" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="bust_cm">Bust (cm)</Label>
                      <Input
                        id="bust_cm"
                        type="number"
                        step="0.1"
                        value={formData.bust_cm}
                        onChange={(e) => setFormData({ ...formData, bust_cm: e.target.value })}
                        placeholder="e.g., 90"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="waist_cm">Waist (cm)</Label>
                      <Input
                        id="waist_cm"
                        type="number"
                        step="0.1"
                        value={formData.waist_cm}
                        onChange={(e) => setFormData({ ...formData, waist_cm: e.target.value })}
                        placeholder="e.g., 70"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="hips_cm">Hips (cm)</Label>
                      <Input
                        id="hips_cm"
                        type="number"
                        step="0.1"
                        value={formData.hips_cm}
                        onChange={(e) => setFormData({ ...formData, hips_cm: e.target.value })}
                        placeholder="e.g., 95"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="shoulder_width_cm">Shoulder Width (cm)</Label>
                      <Input
                        id="shoulder_width_cm"
                        type="number"
                        step="0.1"
                        value={formData.shoulder_width_cm}
                        onChange={(e) => setFormData({ ...formData, shoulder_width_cm: e.target.value })}
                        placeholder="e.g., 38"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="sleeve_length_cm">Sleeve Length (cm)</Label>
                      <Input
                        id="sleeve_length_cm"
                        type="number"
                        step="0.1"
                        value={formData.sleeve_length_cm}
                        onChange={(e) => setFormData({ ...formData, sleeve_length_cm: e.target.value })}
                        placeholder="e.g., 58"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="arm_hole_cm">Arm Hole (cm)</Label>
                      <Input
                        id="arm_hole_cm"
                        type="number"
                        step="0.1"
                        value={formData.arm_hole_cm}
                        onChange={(e) => setFormData({ ...formData, arm_hole_cm: e.target.value })}
                        placeholder="e.g., 42"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="neck_cm">Neck (cm)</Label>
                      <Input
                        id="neck_cm"
                        type="number"
                        step="0.1"
                        value={formData.neck_cm}
                        onChange={(e) => setFormData({ ...formData, neck_cm: e.target.value })}
                        placeholder="e.g., 36"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="wrist_cm">Wrist (cm)</Label>
                      <Input
                        id="wrist_cm"
                        type="number"
                        step="0.1"
                        value={formData.wrist_cm}
                        onChange={(e) => setFormData({ ...formData, wrist_cm: e.target.value })}
                        placeholder="e.g., 16"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="front_neck_depth_cm">Front Neck Depth (cm)</Label>
                      <Input
                        id="front_neck_depth_cm"
                        type="number"
                        step="0.1"
                        value={formData.front_neck_depth_cm}
                        onChange={(e) => setFormData({ ...formData, front_neck_depth_cm: e.target.value })}
                        placeholder="e.g., 8"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="back_neck_depth_cm">Back Neck Depth (cm)</Label>
                      <Input
                        id="back_neck_depth_cm"
                        type="number"
                        step="0.1"
                        value={formData.back_neck_depth_cm}
                        onChange={(e) => setFormData({ ...formData, back_neck_depth_cm: e.target.value })}
                        placeholder="e.g., 4"
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="length" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="kurti_length_cm">Kurti Length (cm)</Label>
                      <Input
                        id="kurti_length_cm"
                        type="number"
                        step="0.1"
                        value={formData.kurti_length_cm}
                        onChange={(e) => setFormData({ ...formData, kurti_length_cm: e.target.value })}
                        placeholder="e.g., 95"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="blouse_length_cm">Blouse Length (cm)</Label>
                      <Input
                        id="blouse_length_cm"
                        type="number"
                        step="0.1"
                        value={formData.blouse_length_cm}
                        onChange={(e) => setFormData({ ...formData, blouse_length_cm: e.target.value })}
                        placeholder="e.g., 38"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="dress_length_cm">Dress Length (cm)</Label>
                      <Input
                        id="dress_length_cm"
                        type="number"
                        step="0.1"
                        value={formData.dress_length_cm}
                        onChange={(e) => setFormData({ ...formData, dress_length_cm: e.target.value })}
                        placeholder="e.g., 110"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="skirt_length_cm">Skirt Length (cm)</Label>
                      <Input
                        id="skirt_length_cm"
                        type="number"
                        step="0.1"
                        value={formData.skirt_length_cm}
                        onChange={(e) => setFormData({ ...formData, skirt_length_cm: e.target.value })}
                        placeholder="e.g., 85"
                      />
                    </div>

                    <div className="space-y-2 col-span-2">
                      <Label htmlFor="notes">Additional Notes</Label>
                      <Textarea
                        id="notes"
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        placeholder="Any special requirements, preferences, or notes..."
                        rows={4}
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingCustomer ? 'Update' : 'Add'} Customer
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {customers.length === 0 ? (
        <Card className="glass-card rounded-modern elevation-3 hover-glow slide-in-up">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="w-12 h-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium text-foreground">No customers yet</p>
            <p className="text-sm text-muted-foreground">Add your first customer to get started</p>
          </CardContent>
        </Card>
      ) : (
        <div className="bento-grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {customers.map((customer) => (
            <Card key={customer.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{customer.customer_name}</CardTitle>
                    <CardDescription>
                      {customer.phone && <div>{customer.phone}</div>}
                      {customer.email && <div className="text-xs">{customer.email}</div>}
                    </CardDescription>
                  </div>
                  <Ruler className="w-5 h-5 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-foreground mb-2">Body Measurements</p>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      {customer.bust_cm && (
                        <div>
                          <span className="text-muted-foreground">Bust:</span>
                          <span className="ml-1 font-medium text-foreground">{customer.bust_cm}cm</span>
                        </div>
                      )}
                      {customer.waist_cm && (
                        <div>
                          <span className="text-muted-foreground">Waist:</span>
                          <span className="ml-1 font-medium text-foreground">{customer.waist_cm}cm</span>
                        </div>
                      )}
                      {customer.hips_cm && (
                        <div>
                          <span className="text-muted-foreground">Hips:</span>
                          <span className="ml-1 font-medium text-foreground">{customer.hips_cm}cm</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {(customer.kurti_length_cm || customer.blouse_length_cm || customer.dress_length_cm) && (
                    <div>
                      <p className="text-sm font-medium text-foreground mb-2">Garment Lengths</p>
                      <div className="flex flex-wrap gap-2">
                        {customer.kurti_length_cm && (
                          <Badge variant="outline">Kurti: {customer.kurti_length_cm}cm</Badge>
                        )}
                        {customer.blouse_length_cm && (
                          <Badge variant="outline">Blouse: {customer.blouse_length_cm}cm</Badge>
                        )}
                        {customer.dress_length_cm && (
                          <Badge variant="outline">Dress: {customer.dress_length_cm}cm</Badge>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleEdit(customer)}
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => {
                        setCustomerToDelete(customer.id);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the customer and all associated measurements.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
