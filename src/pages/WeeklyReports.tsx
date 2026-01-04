import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { 
  getWeeklyReports, 
  createWeeklyReport, 
  getProductionRecords,
  getFabrics 
} from '@/db/api';
import type { WeeklyReport } from '@/types/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { BarChart3, Plus, TrendingUp, Leaf, IndianRupee, Package } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

function getWeekDates(date: Date): { start: string; end: string } {
  const current = new Date(date);
  const first = current.getDate() - current.getDay();
  const last = first + 6;

  const weekStart = new Date(current.setDate(first));
  const weekEnd = new Date(current.setDate(last));

  return {
    start: weekStart.toISOString().split('T')[0],
    end: weekEnd.toISOString().split('T')[0],
  };
}

export default function WeeklyReports() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [reports, setReports] = useState<WeeklyReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!user) return;
    loadReports();
  }, [user]);

  const loadReports = async () => {
    if (!user) return;
    try {
      const data = await getWeeklyReports(user.id);
      setReports(data);
    } catch (error) {
      console.error('Error loading reports:', error);
      toast({
        title: 'Error',
        description: 'Failed to load reports',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const generateWeeklyReport = async () => {
    if (!user) return;
    setGenerating(true);

    try {
      const weekDates = getWeekDates(new Date());
      
      // Get all fabrics and production records
      const [fabrics, productionRecords] = await Promise.all([
        getFabrics(user.id),
        getProductionRecords(user.id),
      ]);

      // Filter production records for this week
      const weekProduction = productionRecords.filter(record => {
        const recordDate = new Date(record.production_date);
        return recordDate >= new Date(weekDates.start) && recordDate <= new Date(weekDates.end);
      });

      // Calculate stats
      const availableFabrics = fabrics.filter(f => f.is_available);
      const totalFabricAvailable = availableFabrics.reduce(
        (sum, f) => sum + (f.length_meters * f.width_meters),
        0
      );

      const totalFabricUsed = weekProduction.reduce(
        (sum, r) => sum + r.fabric_used_meters,
        0
      );

      const totalFabricSaved = weekProduction.reduce(
        (sum, r) => sum + r.fabric_saved_meters,
        0
      );

      const totalCostReduction = weekProduction.reduce(
        (sum, r) => sum + r.cost_reduction,
        0
      );

      const garmentsProduced = weekProduction.reduce(
        (sum, r) => sum + r.quantity,
        0
      );

      // Create report
      await createWeeklyReport({
        user_id: user.id,
        week_start_date: weekDates.start,
        week_end_date: weekDates.end,
        total_fabric_available: totalFabricAvailable,
        total_fabric_used: totalFabricUsed,
        total_fabric_saved: totalFabricSaved,
        total_cost_reduction: totalCostReduction,
        garments_produced: garmentsProduced,
      });

      toast({
        title: 'Success',
        description: 'Weekly report generated successfully',
      });

      loadReports();
    } catch (error) {
      console.error('Error generating report:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate report',
        variant: 'destructive',
      });
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="section-modern mesh-gradient min-h-screen scroll-modern">
        <Skeleton className="h-8 w-64 bg-muted" />
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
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
          <h1 className="text-display gradient-text sparkle text-modern">Weekly Reports</h1>
          <p className="text-muted-foreground mt-1 text-lg fade-in delay-100">
            Track weekly fabric usage and production metrics
          </p>
        </div>
        <Button onClick={generateWeeklyReport} disabled={generating}>
          <Plus className="w-4 h-4 mr-2" />
          {generating ? 'Generating...' : 'Generate Report'}
        </Button>
      </div>

      {reports.length === 0 ? (
        <Card className="glass-card rounded-modern elevation-3 hover-glow slide-in-up">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <BarChart3 className="w-12 h-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium text-foreground">No reports yet</p>
            <p className="text-sm text-muted-foreground mb-4">
              Generate your first weekly report to track progress
            </p>
            <Button onClick={generateWeeklyReport} disabled={generating}>
              <Plus className="w-4 h-4 mr-2" />
              Generate Report
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => {
            const efficiency = report.total_fabric_used > 0
              ? ((report.total_fabric_saved / report.total_fabric_used) * 100)
              : 0;

            return (
              <Card key={report.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>
                        Week of {new Date(report.week_start_date).toLocaleDateString()} - {new Date(report.week_end_date).toLocaleDateString()}
                      </CardTitle>
                      <CardDescription>
                        Generated on {new Date(report.created_at).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    <Badge variant={efficiency > 10 ? 'default' : 'secondary'}>
                      {efficiency.toFixed(1)}% efficiency
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="bento-grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <div className="flex items-start gap-3 p-3 rounded-lg bg-accent">
                      <Package className="w-5 h-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Available Fabric</p>
                        <p className="text-xl font-bold text-foreground">
                          {report.total_fabric_available.toFixed(2)} m²
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-3 rounded-lg bg-accent">
                      <TrendingUp className="w-5 h-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Fabric Used</p>
                        <p className="text-xl font-bold text-foreground">
                          {report.total_fabric_used.toFixed(2)} m
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-3 rounded-lg bg-accent">
                      <Leaf className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Fabric Saved</p>
                        <p className="text-xl font-bold text-primary">
                          {report.total_fabric_saved.toFixed(2)} m
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-3 rounded-lg bg-accent">
                      <IndianRupee className="w-5 h-5 text-secondary mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Cost Reduction</p>
                        <p className="text-xl font-bold text-secondary">
                          ₹{report.total_cost_reduction.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-3 rounded-lg bg-accent">
                      <BarChart3 className="w-5 h-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Garments Produced</p>
                        <p className="text-xl font-bold text-foreground">
                          {report.garments_produced}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-3 rounded-lg bg-accent">
                      <TrendingUp className="w-5 h-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Avg per Garment</p>
                        <p className="text-xl font-bold text-foreground">
                          {report.garments_produced > 0
                            ? (report.total_fabric_used / report.garments_produced).toFixed(2)
                            : 0} m
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
