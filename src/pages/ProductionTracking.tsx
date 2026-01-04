import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { 
  getProductionRecords, 
  createProductionRecord, 
  getAvailableFabrics, 
  getGarmentTemplates,
  updateFabric 
} from '@/db/api';
import type { ProductionRecord, Fabric, GarmentTemplate } from '@/types/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Plus, ClipboardList, Leaf, IndianRupee } from 'lucide-react';

export default function ProductionTracking() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [records, setRecords] = useState<ProductionRecord[]>([]);
  const [fabrics, setFabrics] = useState<Fabric[]>([]);
  const [templates, setTemplates] = useState<GarmentTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    fabric_id: '',
    garment_template_id: '',
    quantity: '1',
    fabric_used_meters: '',
    fabric_saved_meters: '',
    cost_reduction: '',
    production_date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  useEffect(() => {
    if (!user) return;
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;
    try {
      const [recordsData, fabricsData, templatesData] = await Promise.all([
        getProductionRecords(user.id),
        getAvailableFabrics(user.id),
        getGarmentTemplates(),
      ]);

      setRecords(recordsData);
      setFabrics(fabricsData);
      setTemplates(templatesData);
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load data',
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
      const recordData = {
        user_id: user.id,
        fabric_id: formData.fabric_id,
        garment_template_id: formData.garment_template_id,
        quantity: parseInt(formData.quantity),
        fabric_used_meters: parseFloat(formData.fabric_used_meters),
        fabric_saved_meters: parseFloat(formData.fabric_saved_meters || '0'),
        cost_reduction: parseFloat(formData.cost_reduction || '0'),
        production_date: formData.production_date,
        notes: formData.notes || null,
      };

      await createProductionRecord(recordData);

      // Update fabric availability
      const selectedFabric = fabrics.find(f => f.id === formData.fabric_id);
      if (selectedFabric) {
        const remainingLength = selectedFabric.length_meters - parseFloat(formData.fabric_used_meters);
        
        if (remainingLength <= 0.1) {
          // Mark fabric as unavailable if less than 0.1m remaining
          await updateFabric(selectedFabric.id, { is_available: false });
        } else {
          // Update fabric length
          await updateFabric(selectedFabric.id, { length_meters: remainingLength });
        }
      }

      toast({
        title: 'Success',
        description: 'Production record added successfully',
      });

      setDialogOpen(false);
      resetForm();
      loadData();
    } catch (error) {
      console.error('Error saving production record:', error);
      toast({
        title: 'Error',
        description: 'Failed to save production record',
        variant: 'destructive',
      });
    }
  };

  const resetForm = () => {
    setFormData({
      fabric_id: '',
      garment_template_id: '',
      quantity: '1',
      fabric_used_meters: '',
      fabric_saved_meters: '',
      cost_reduction: '',
      production_date: new Date().toISOString().split('T')[0],
      notes: '',
    });
  };

  const handleTemplateChange = (templateId: string) => {
    setFormData({ ...formData, garment_template_id: templateId });
    
    const template = templates.find(t => t.id === templateId);
    if (template && formData.quantity) {
      const quantity = parseInt(formData.quantity);
      const fabricUsed = template.fabric_required_meters * quantity;
      setFormData(prev => ({
        ...prev,
        fabric_used_meters: fabricUsed.toFixed(2),
      }));
    }
  };

  const handleQuantityChange = (quantity: string) => {
    setFormData({ ...formData, quantity });
    
    if (formData.garment_template_id) {
      const template = templates.find(t => t.id === formData.garment_template_id);
      if (template && quantity) {
        const qty = parseInt(quantity);
        const fabricUsed = template.fabric_required_meters * qty;
        setFormData(prev => ({
          ...prev,
          fabric_used_meters: fabricUsed.toFixed(2),
        }));
      }
    }
  };

  if (loading) {
    return (
      <div className="section-modern mesh-gradient min-h-screen scroll-modern">
        <Skeleton className="h-8 w-64 bg-muted" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-32 bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  const totalProduced = records.reduce((sum, r) => sum + r.quantity, 0);
  const totalFabricUsed = records.reduce((sum, r) => sum + r.fabric_used_meters, 0);
  const totalFabricSaved = records.reduce((sum, r) => sum + r.fabric_saved_meters, 0);
  const totalCostReduction = records.reduce((sum, r) => sum + r.cost_reduction, 0);

  return (
    <div className="section-modern mesh-gradient min-h-screen scroll-modern">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-display gradient-text sparkle text-modern">Production Tracking</h1>
          <p className="text-muted-foreground mt-1 text-lg fade-in delay-100">
            Record and monitor garment production
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button disabled={fabrics.length === 0}>
              <Plus className="w-4 h-4 mr-2" />
              Record Production
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Record Production</DialogTitle>
              <DialogDescription>
                Enter production details below
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="fabric_id">Fabric *</Label>
                  <Select
                    value={formData.fabric_id}
                    onValueChange={(value) => setFormData({ ...formData, fabric_id: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select fabric" />
                    </SelectTrigger>
                    <SelectContent>
                      {fabrics.map((fabric) => (
                        <SelectItem key={fabric.id} value={fabric.id}>
                          {fabric.fabric_type} - {fabric.color} ({fabric.length_meters}m × {fabric.width_meters}m)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 col-span-2">
                  <Label htmlFor="garment_template_id">Garment Type *</Label>
                  <Select
                    value={formData.garment_template_id}
                    onValueChange={handleTemplateChange}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select garment" />
                    </SelectTrigger>
                    <SelectContent>
                      {templates.map((template) => (
                        <SelectItem key={template.id} value={template.id}>
                          {template.name} ({template.fabric_required_meters}m per piece)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity *</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    value={formData.quantity}
                    onChange={(e) => handleQuantityChange(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fabric_used_meters">Fabric Used (meters) *</Label>
                  <Input
                    id="fabric_used_meters"
                    type="number"
                    step="0.01"
                    value={formData.fabric_used_meters}
                    onChange={(e) => setFormData({ ...formData, fabric_used_meters: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fabric_saved_meters">Fabric Saved (meters)</Label>
                  <Input
                    id="fabric_saved_meters"
                    type="number"
                    step="0.01"
                    value={formData.fabric_saved_meters}
                    onChange={(e) => setFormData({ ...formData, fabric_saved_meters: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cost_reduction">Cost Reduction ($)</Label>
                  <Input
                    id="cost_reduction"
                    type="number"
                    step="0.01"
                    value={formData.cost_reduction}
                    onChange={(e) => setFormData({ ...formData, cost_reduction: e.target.value })}
                  />
                </div>

                <div className="space-y-2 col-span-2">
                  <Label htmlFor="production_date">Production Date *</Label>
                  <Input
                    id="production_date"
                    type="date"
                    value={formData.production_date}
                    onChange={(e) => setFormData({ ...formData, production_date: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2 col-span-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={3}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  Record Production
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Stats */}
      <div className="bento-grid gap-4 md:grid-cols-4">
        <Card className="glass-card rounded-modern elevation-3 hover-glow slide-in-up">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Produced</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{totalProduced}</div>
            <p className="text-xs text-muted-foreground mt-1 text-lg fade-in delay-100">Garments</p>
          </CardContent>
        </Card>

        <Card className="glass-card rounded-modern elevation-3 hover-glow slide-in-up">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fabric Used</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{totalFabricUsed.toFixed(2)}m</div>
            <p className="text-xs text-muted-foreground mt-1 text-lg fade-in delay-100">Total meters</p>
          </CardContent>
        </Card>

        <Card className="glass-card rounded-modern elevation-3 hover-glow slide-in-up">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fabric Saved</CardTitle>
            <Leaf className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{totalFabricSaved.toFixed(2)}m</div>
            <p className="text-xs text-muted-foreground mt-1 text-lg fade-in delay-100">Waste reduction</p>
          </CardContent>
        </Card>

        <Card className="glass-card rounded-modern elevation-3 hover-glow slide-in-up">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cost Saved</CardTitle>
            <IndianRupee className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-secondary">₹{totalCostReduction.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1 text-lg fade-in delay-100">Total savings</p>
          </CardContent>
        </Card>
      </div>

      {/* Production Records */}
      <Card className="glass-card rounded-modern elevation-3 hover-glow slide-in-up">
        <CardHeader>
          <CardTitle>Production History</CardTitle>
          <CardDescription>All recorded production activities</CardDescription>
        </CardHeader>
        <CardContent>
          {records.length === 0 ? (
            <p className="text-sm text-muted-foreground">No production records yet</p>
          ) : (
            <div className="space-y-3">
              {records.map((record) => (
                <div
                  key={record.id}
                  className="p-4 rounded-lg border border-border bg-card"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-medium text-foreground">
                        {record.quantity} garment{record.quantity > 1 ? 's' : ''}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(record.production_date).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant="outline">
                      Production
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div>
                      <p className="text-muted-foreground">Fabric Used</p>
                      <p className="font-medium text-foreground">{record.fabric_used_meters.toFixed(2)}m</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Fabric Saved</p>
                      <p className="font-medium text-primary">{record.fabric_saved_meters.toFixed(2)}m</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Cost Reduction</p>
                      <p className="font-medium text-secondary">${record.cost_reduction.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Efficiency</p>
                      <p className="font-medium text-foreground">
                        {record.fabric_used_meters > 0 
                          ? ((record.fabric_saved_meters / record.fabric_used_meters) * 100).toFixed(1)
                          : 0}%
                      </p>
                    </div>
                  </div>
                  {record.notes && (
                    <p className="text-xs text-muted-foreground mt-2">{record.notes}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
