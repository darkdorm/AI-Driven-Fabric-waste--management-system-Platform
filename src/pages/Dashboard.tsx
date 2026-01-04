import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getDashboardStats, getAvailableFabrics, getProductionRecords } from '@/db/api';
import type { DashboardStats, Fabric, ProductionRecord } from '@/types/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Package, TrendingUp, Scissors, IndianRupee, Leaf, BarChart3 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentFabrics, setRecentFabrics] = useState<Fabric[]>([]);
  const [recentProduction, setRecentProduction] = useState<ProductionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const loadData = async () => {
      try {
        const [statsData, fabricsData, productionData] = await Promise.all([
          getDashboardStats(user.id),
          getAvailableFabrics(user.id),
          getProductionRecords(user.id),
        ]);

        setStats(statsData);
        setRecentFabrics(fabricsData.slice(0, 5));
        setRecentProduction(productionData.slice(0, 5));
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user]);

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-64 bg-muted" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-32 bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  const utilizationRate = stats?.totalFabrics 
    ? ((stats.totalFabrics - stats.availableFabrics) / stats.totalFabrics) * 100 
    : 0;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Overview of your fabric inventory and production metrics
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Fabrics</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats?.totalFabrics || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats?.availableFabrics || 0} available
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Fabric</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {stats?.totalFabricMeters.toFixed(2) || 0} m²
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Total square meters
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Garments Produced</CardTitle>
            <Scissors className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats?.garmentsProduced || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Total production count
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fabric Saved</CardTitle>
            <Leaf className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {stats?.fabricSaved.toFixed(2) || 0} m
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Waste reduction achieved
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cost Reduction</CardTitle>
            <IndianRupee className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-secondary">
              ₹{stats?.costReduction.toFixed(2) || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Total savings
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Utilization Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {utilizationRate.toFixed(1)}%
            </div>
            <Progress value={utilizationRate} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Fabrics</CardTitle>
            <CardDescription>Latest fabric additions to inventory</CardDescription>
          </CardHeader>
          <CardContent>
            {recentFabrics.length === 0 ? (
              <p className="text-sm text-muted-foreground">No fabrics added yet</p>
            ) : (
              <div className="space-y-3">
                {recentFabrics.map((fabric) => (
                  <div key={fabric.id} className="flex items-center justify-between p-3 rounded-lg bg-accent">
                    <div>
                      <p className="font-medium text-sm text-foreground capitalize">
                        {fabric.fabric_type} - {fabric.color}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {fabric.length_meters}m × {fabric.width_meters}m
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">
                        {new Date(fabric.entry_date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Production</CardTitle>
            <CardDescription>Latest garments produced</CardDescription>
          </CardHeader>
          <CardContent>
            {recentProduction.length === 0 ? (
              <p className="text-sm text-muted-foreground">No production records yet</p>
            ) : (
              <div className="space-y-3">
                {recentProduction.map((record) => (
                  <div key={record.id} className="flex items-center justify-between p-3 rounded-lg bg-accent">
                    <div>
                      <p className="font-medium text-sm text-foreground">
                        {record.quantity} garment{record.quantity > 1 ? 's' : ''}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Used: {record.fabric_used_meters.toFixed(2)}m
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-primary font-medium">
                        Saved: {record.fabric_saved_meters.toFixed(2)}m
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(record.production_date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
