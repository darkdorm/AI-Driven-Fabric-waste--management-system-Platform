import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getFabrics, createFabric, updateFabric, deleteFabric } from '@/db/api';
import type { Fabric, FabricType } from '@/types/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2, Package } from 'lucide-react';

const fabricTypes: FabricType[] = [
  'cotton', 'silk', 'synthetic', 'wool', 'linen', 
  'polyester', 'rayon', 'denim', 'chiffon', 'velvet', 'other'
];

const patternOptions = [
  'Solid',
  'Striped',
  'Checked',
  'Floral',
  'Geometric',
  'Abstract',
  'Polka Dots',
  'Paisley',
  'Animal Print',
  'Embroidered',
  'Printed',
  'Plain',
  'Other'
];

export default function FabricInventory() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [fabrics, setFabrics] = useState<Fabric[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingFabric, setEditingFabric] = useState<Fabric | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [fabricToDelete, setFabricToDelete] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    fabric_type: 'cotton' as FabricType,
    color: '',
    pattern: '',
    length_meters: '',
    width_meters: '',
    client_name: '',
    notes: '',
    entry_date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    if (!user) return;
    loadFabrics();
  }, [user]);

  const loadFabrics = async () => {
    if (!user) return;
    try {
      const data = await getFabrics(user.id);
      setFabrics(data);
    } catch (error) {
      console.error('Error loading fabrics:', error);
      toast({
        title: 'Error',
        description: 'Failed to load fabrics',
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
      const fabricData = {
        user_id: user.id,
        fabric_type: formData.fabric_type,
        color: formData.color,
        pattern: formData.pattern || null,
        length_meters: parseFloat(formData.length_meters),
        width_meters: parseFloat(formData.width_meters),
        client_name: formData.client_name || null,
        notes: formData.notes || null,
        entry_date: formData.entry_date,
        is_available: true,
        image_url: null,
        ai_analyzed: false,
        ai_dimensions: null,
        ai_shape_description: null,
        ai_confidence: null,
      };

      if (editingFabric) {
        await updateFabric(editingFabric.id, fabricData);
        toast({
          title: 'Success',
          description: 'Fabric updated successfully',
        });
      } else {
        await createFabric(fabricData);
        toast({
          title: 'Success',
          description: 'Fabric added successfully',
        });
      }

      setDialogOpen(false);
      resetForm();
      loadFabrics();
    } catch (error) {
      console.error('Error saving fabric:', error);
      toast({
        title: 'Error',
        description: 'Failed to save fabric',
        variant: 'destructive',
      });
    }
  };

  const handleEdit = (fabric: Fabric) => {
    setEditingFabric(fabric);
    setFormData({
      fabric_type: fabric.fabric_type,
      color: fabric.color,
      pattern: fabric.pattern || '',
      length_meters: fabric.length_meters.toString(),
      width_meters: fabric.width_meters.toString(),
      client_name: fabric.client_name || '',
      notes: fabric.notes || '',
      entry_date: fabric.entry_date,
    });
    setDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!fabricToDelete) return;

    try {
      await deleteFabric(fabricToDelete);
      toast({
        title: 'Success',
        description: 'Fabric deleted successfully',
      });
      setDeleteDialogOpen(false);
      setFabricToDelete(null);
      loadFabrics();
    } catch (error) {
      console.error('Error deleting fabric:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete fabric',
        variant: 'destructive',
      });
    }
  };

  const resetForm = () => {
    setEditingFabric(null);
    setFormData({
      fabric_type: 'cotton',
      color: '',
      pattern: '',
      length_meters: '',
      width_meters: '',
      client_name: '',
      notes: '',
      entry_date: new Date().toISOString().split('T')[0],
    });
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6 mesh-gradient min-h-screen">
        <Skeleton className="h-8 w-64 bg-muted" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-48 bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="section-modern mesh-gradient min-h-screen scroll-modern">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-display gradient-text sparkle text-modern">Fabric Inventory</h1>
          <p className="text-muted-foreground mt-1 text-lg fade-in delay-100">
            Manage your fabric collection
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="btn-modern rounded-modern hover-glow shimmer">
              <Plus className="w-4 h-4 mr-2" />
              Add Fabric
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto glass-card rounded-modern-lg scroll-modern">
            <DialogHeader>
              <DialogTitle>{editingFabric ? 'Edit Fabric' : 'Add New Fabric'}</DialogTitle>
              <DialogDescription>
                Enter the fabric details below
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fabric_type">Fabric Type *</Label>
                  <Select
                    value={formData.fabric_type}
                    onValueChange={(value) => setFormData({ ...formData, fabric_type: value as FabricType })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {fabricTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="color">Color *</Label>
                  <Input
                    id="color"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    placeholder="e.g., Red, Blue, Multi-color"
                    required
                  />
                </div>

                <div className="space-y-2 col-span-2">
                  <Label htmlFor="pattern">Pattern</Label>
                  <Select
                    value={formData.pattern}
                    onValueChange={(value) => setFormData({ ...formData, pattern: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select pattern (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      {patternOptions.map((pattern) => (
                        <SelectItem key={pattern} value={pattern}>
                          {pattern}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="entry_date">Entry Date *</Label>
                  <Input
                    id="entry_date"
                    type="date"
                    value={formData.entry_date}
                    onChange={(e) => setFormData({ ...formData, entry_date: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="client_name">Client/Owner Name</Label>
                  <Input
                    id="client_name"
                    value={formData.client_name}
                    onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                    placeholder="Optional"
                  />
                </div>

                <div className="col-span-2">
                  <h3 className="text-sm font-medium text-foreground mb-3">Fabric Measurements *</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="length_meters">Length (meters)</Label>
                      <div className="relative">
                        <Input
                          id="length_meters"
                          type="number"
                          step="0.01"
                          min="0.01"
                          value={formData.length_meters}
                          onChange={(e) => setFormData({ ...formData, length_meters: e.target.value })}
                          placeholder="0.00"
                          className="pr-12"
                          required
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                          m
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Standard: 1m = 100cm = 39.37 inches
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="width_meters">Width (meters)</Label>
                      <div className="relative">
                        <Input
                          id="width_meters"
                          type="number"
                          step="0.01"
                          min="0.01"
                          value={formData.width_meters}
                          onChange={(e) => setFormData({ ...formData, width_meters: e.target.value })}
                          placeholder="0.00"
                          className="pr-12"
                          required
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                          m
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Common: 0.9m, 1.1m, 1.4m, 1.5m
                      </p>
                    </div>
                  </div>
                  
                  <div className="mt-3 p-3 rounded-lg bg-accent">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Total Area:</span>
                      <span className="font-semibold text-foreground">
                        {formData.length_meters && formData.width_meters
                          ? `${(parseFloat(formData.length_meters) * parseFloat(formData.width_meters)).toFixed(2)} m²`
                          : '0.00 m²'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 col-span-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Additional information about the fabric (quality, source, special features, etc.)"
                    rows={3}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingFabric ? 'Update' : 'Add'} Fabric
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {fabrics.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Package className="w-12 h-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium text-foreground">No fabrics yet</p>
            <p className="text-sm text-muted-foreground">Add your first fabric to get started</p>
          </CardContent>
        </Card>
      ) : (
        <div className="bento-grid">
          {fabrics.map((fabric) => (
            <Card key={fabric.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="capitalize">{fabric.fabric_type}</CardTitle>
                    <CardDescription>{fabric.color}</CardDescription>
                  </div>
                  <Badge variant={fabric.is_available ? 'default' : 'secondary'}>
                    {fabric.is_available ? 'Available' : 'Used'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Dimensions:</span>
                    <span className="font-medium text-foreground">
                      {fabric.length_meters}m × {fabric.width_meters}m
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Area:</span>
                    <span className="font-medium text-foreground">
                      {(fabric.length_meters * fabric.width_meters).toFixed(2)} m²
                    </span>
                  </div>
                  {fabric.pattern && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Pattern:</span>
                      <span className="font-medium text-foreground">{fabric.pattern}</span>
                    </div>
                  )}
                  {fabric.client_name && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Client:</span>
                      <span className="font-medium text-foreground">{fabric.client_name}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Entry Date:</span>
                    <span className="font-medium text-foreground">
                      {new Date(fabric.entry_date).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleEdit(fabric)}
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setFabricToDelete(fabric.id);
                      setDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    Delete
                  </Button>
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
              This action cannot be undone. This will permanently delete the fabric from your inventory.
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
