import { useEffect, useState } from 'react';
import TutorialProvider, { getDashboardSteps } from "@/components/tutorial/TutorialProvider";
import HelpButton from "@/components/tutorial/HelpButton";
import FabricMergeDemo from "@/components/production/FabricMergeDemo";
import { useAuth } from '@/contexts/AuthContext';
import { getDashboardStats, getFabrics, getProductionRecords, getGarmentTemplates } from '@/db/api';
import type { DashboardStats, Fabric, ProductionRecord, GarmentTemplate } from '@/types/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Package, TrendingUp, Leaf, IndianRupee, Scissors, AlertCircle, CheckCircle, Sparkles, Shirt } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

interface FabricByColor {
  color: string;
  totalMeters: number;
  fabricCount: number;
  fabrics: Fabric[];
}

interface DressModelRequirement {
  name: string;
  requiredMeters: number;
  minWidth: number;
  imageUrl: string;
}

interface ModelAvailability {
  model: DressModelRequirement;
  canCreate: boolean;
  shortage: number;
  availableFabric: number;
  possibleQuantity: number;
}

const dressModels: DressModelRequirement[] = [
  { 
    name: 'Chudidar', 
    requiredMeters: 4.5, 
    minWidth: 1.0,
    imageUrl: 'https://miaoda-site-img.s3cdn.medo.dev/images/d18f1a5e-1579-448e-98b9-b847e7d81ee5.jpg'
  },
  { 
    name: 'Frock', 
    requiredMeters: 2.0, 
    minWidth: 1.1,
    imageUrl: 'https://miaoda-site-img.s3cdn.medo.dev/images/6093e4eb-e163-4d62-af18-30007422b81f.jpg'
  },
  { 
    name: 'Blouse', 
    requiredMeters: 0.8, 
    minWidth: 0.9,
    imageUrl: 'https://miaoda-site-img.s3cdn.medo.dev/images/c5b4100c-0ad0-450b-9eba-28ba655a2fe3.jpg'
  },
  { 
    name: 'Kids Dress (2-4 yrs)', 
    requiredMeters: 1.5, 
    minWidth: 0.8,
    imageUrl: 'https://miaoda-site-img.s3cdn.medo.dev/images/d713e4ad-116d-484b-8edb-962e726b19b4.jpg'
  },
  { 
    name: 'Kids Dress (5-8 yrs)', 
    requiredMeters: 2.0, 
    minWidth: 0.9,
    imageUrl: 'https://miaoda-site-img.s3cdn.medo.dev/images/3aac07db-2abc-4a92-982f-59f6520c0f13.jpg'
  },
  { 
    name: 'Standard Kurti', 
    requiredMeters: 2.5, 
    minWidth: 1.0,
    imageUrl: 'https://miaoda-site-img.s3cdn.medo.dev/images/023b788d-c327-473b-8b0a-d2f9ec240a9e.jpg'
  },
  { 
    name: 'Long Kurti', 
    requiredMeters: 3.0, 
    minWidth: 1.0,
    imageUrl: 'https://miaoda-site-img.s3cdn.medo.dev/images/32ff5174-0628-45da-a0c3-554bbbad3984.jpg'
  },
  { 
    name: 'Casual Dress', 
    requiredMeters: 2.5, 
    minWidth: 1.2,
    imageUrl: 'https://miaoda-site-img.s3cdn.medo.dev/images/98ce2997-4419-494b-b06f-f77736fbc5fa.jpg'
  },
];

export default function DashboardEnhanced() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [fabrics, setFabrics] = useState<Fabric[]>([]);
  const [fabricsByColor, setFabricsByColor] = useState<FabricByColor[]>([]);
  const [modelAvailability, setModelAvailability] = useState<ModelAvailability[]>([]);
  const [recentProduction, setRecentProduction] = useState<ProductionRecord[]>([]);
  const [garmentTemplates, setGarmentTemplates] = useState<GarmentTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMergeDemo, setShowMergeDemo] = useState(false);
  const [selectedGarment, setSelectedGarment] = useState<{ name: string; requiredMeters: number; fabrics: Fabric[] } | null>(null);

  useEffect(() => {
    if (!user) return;
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;
    try {
      const [statsData, fabricsData, productionData, templatesData] = await Promise.all([
        getDashboardStats(user.id),
        getFabrics(user.id),
        getProductionRecords(user.id),
        getGarmentTemplates(),
      ]);

      setStats(statsData);
      setFabrics(fabricsData);
      setRecentProduction(productionData.slice(0, 5));
      setGarmentTemplates(templatesData);

      // Group fabrics by color
      const colorGroups = fabricsData
        .filter(f => f.is_available)
        .reduce((acc, fabric) => {
          const color = fabric.color.toLowerCase();
          if (!acc[color]) {
            acc[color] = {
              color: fabric.color,
              totalMeters: 0,
              fabricCount: 0,
              fabrics: [],
            };
          }
          acc[color].totalMeters += fabric.length_meters;
          acc[color].fabricCount += 1;
          acc[color].fabrics.push(fabric);
          return acc;
        }, {} as Record<string, FabricByColor>);

      const colorGroupsArray = Object.values(colorGroups).sort((a, b) => b.totalMeters - a.totalMeters);
      setFabricsByColor(colorGroupsArray);

      // Calculate model availability
      const availability = dressModels.map(model => {
        // Find fabrics that meet width requirement
        const suitableFabrics = fabricsData.filter(
          f => f.is_available && f.width_meters >= model.minWidth
        );

        const totalAvailable = suitableFabrics.reduce((sum, f) => sum + f.length_meters, 0);
        const canCreate = totalAvailable >= model.requiredMeters;
        const shortage = canCreate ? 0 : model.requiredMeters - totalAvailable;
        const possibleQuantity = Math.floor(totalAvailable / model.requiredMeters);

        return {
          model,
          canCreate,
          shortage,
          availableFabric: totalAvailable,
          possibleQuantity,
        };
      });

      setModelAvailability(availability);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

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

  const utilizationRate = stats && stats.totalFabricMeters > 0
    ? ((stats.totalFabricMeters - (fabrics.filter(f => f.is_available).reduce((sum, f) => sum + f.length_meters, 0))) / stats.totalFabricMeters) * 100
    : 0;

  return (
    <TutorialProvider steps={getDashboardSteps()} page="dashboard">
    <div className="flex min-h-screen mesh-gradient">
      {/* Side Menu - Dress Models */}
      <div className="hidden xl:block w-80 border-r border-border frosted p-6 space-y-4 overflow-y-auto scroll-modern" data-tour="dress-models">
        <div className="flex items-center gap-2 mb-4 slide-in-left">
          <Shirt className="w-5 h-5 text-primary wiggle" />
          <h2 className="text-lg font-bold gradient-text-accent text-modern">Dress Models</h2>
        </div>
        
        <div className="space-y-3">
          {modelAvailability.map((item, index) => {
            const handleCardClick = () => {
              if (item.canCreate) {
                // Find fabrics that can be used for this garment
                const suitableFabrics = fabrics.filter(f => 
                  f.is_available && 
                  f.width_meters >= item.model.minWidth
                ).slice(0, Math.ceil(item.model.requiredMeters / 2)); // Get some sample fabrics
                
                setSelectedGarment({
                  name: item.model.name,
                  requiredMeters: item.model.requiredMeters,
                  fabrics: suitableFabrics
                });
                setShowMergeDemo(true);
              }
            };

            return (
            <Card 
              key={index} 
              className={`
                ${item.canCreate ? 'glass-card border-success hover-glow glow slide-in-left rounded-modern elevation-3 cursor-pointer' : 'glass-card border-destructive hover-glow slide-in-left rounded-modern elevation-3'}
                ${item.canCreate ? 'hover:scale-105 transition-transform' : ''}
              `}
              onClick={handleCardClick}
            >
              <CardContent className="p-4">
                <div className="space-y-3">
                  {/* Image and Title */}
                  <div className="flex items-start gap-3">
                    <div className="relative w-20 h-20 flex-shrink-0 rounded-modern overflow-hidden border-2 border-primary shadow-primary hover-scale">
                      <img 
                        src={item.model.imageUrl} 
                        alt={item.model.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      {item.canCreate && (
                        <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors flex items-center justify-center">
                          <Sparkles className="w-6 h-6 text-white opacity-0 hover:opacity-100 transition-opacity" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-medium text-sm text-foreground leading-tight">{item.model.name}</h3>
                        {item.canCreate ? (
                          <CheckCircle className="w-4 h-4 text-success flex-shrink-0 heartbeat" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0 pulse-slow" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Required: {item.model.requiredMeters}m
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Width ≥{item.model.minWidth}m
                      </p>
                      {item.canCreate && (
                        <p className="text-xs text-primary font-medium mt-1 animate-pulse">
                          Click to see merge demo →
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Status and Progress */}
                  {item.canCreate ? (
                    <div className="space-y-1">
                      <Badge variant="default" className="text-xs bg-success hover:bg-success shimmer rounded-modern">
                        Can create {item.possibleQuantity} piece{item.possibleQuantity > 1 ? 's' : ''}
                      </Badge>
                      <Progress value={100} className="h-2" />
                      <p className="text-xs text-success font-medium sparkle">
                        ✓ {item.availableFabric.toFixed(1)}m available
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <Badge variant="destructive" className="text-xs rounded-modern">
                        Need {item.shortage.toFixed(1)}m more
                      </Badge>
                      <Progress 
                        value={(item.availableFabric / item.model.requiredMeters) * 100} 
                        className="h-2"
                      />
                      <p className="text-xs text-muted-foreground">
                        {item.availableFabric.toFixed(1)}m / {item.model.requiredMeters}m
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
            );
          })}
        </div>

        <Link to="/inventory">
          <Button className="w-full mt-4 shimmer hover-scale btn-modern rounded-modern">
            <Package className="w-4 h-4 mr-2" />
            Manage Fabric
          </Button>
        </Link>
      </div>

      {/* Main Dashboard */}
      <div className="flex-1 p-6 space-y-6 overflow-y-auto scroll-modern">
        <div className="slide-in-up">
          <h1 className="text-display gradient-text sparkle text-modern">Dashboard</h1>
          <p className="text-muted-foreground mt-1 fade-in delay-100 text-lg">
            Real-time fabric tracking and production overview
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="glass-card card-primary hover-glow slide-in-up shimmer rounded-modern elevation-3" data-tour="total-fabrics">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-modern">Total Fabrics</CardTitle>
              <Package className="h-4 w-4 text-primary float" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary bounce-in">{stats?.totalFabrics || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats?.availableFabrics || 0} available
              </p>
            </CardContent>
          </Card>

          <Card className="glass-card card-secondary hover-glow slide-in-up delay-100 shimmer rounded-modern elevation-3" data-tour="available-fabrics">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Available Fabric</CardTitle>
              <Scissors className="h-4 w-4 text-secondary heartbeat" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {fabrics.filter(f => f.is_available).reduce((sum, f) => sum + f.length_meters, 0).toFixed(1)}m
              </div>
              <p className="text-xs text-secondary mt-1">
                Total length in meters
              </p>
            </CardContent>
          </Card>

          <Card className="glass-card card-accent hover-glow slide-in-up delay-200 shimmer rounded-modern elevation-3">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Utilization Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-accent pulse-slow" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{utilizationRate.toFixed(1)}%</div>
              <Progress value={utilizationRate} className="mt-2" />
            </CardContent>
          </Card>

          <Card className="glass-card card-success hover-glow slide-in-up delay-300 shimmer rounded-modern elevation-3" data-tour="production-count">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Garments Produced</CardTitle>
              <Shirt className="h-4 w-4 text-secondary sparkle" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{stats?.garmentsProduced || 0}</div>
              <p className="text-xs text-secondary mt-1">
                Total production count
              </p>
            </CardContent>
          </Card>

          <Card className="glass-card card-primary hover-glow slide-in-up delay-400 shimmer rounded-modern elevation-3">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Fabric Saved</CardTitle>
              <Leaf className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">
                {stats?.fabricSaved.toFixed(2) || 0}m
              </div>
              <p className="text-xs text-secondary mt-1">
                Waste reduction achieved
              </p>
            </CardContent>
          </Card>

          <Card className="glass-card card-warning hover-glow slide-in-up delay-500 shimmer rounded-modern elevation-3">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Cost Reduction</CardTitle>
              <IndianRupee className="h-4 w-4 text-warning glow" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-warning">
                ₹{stats?.costReduction.toFixed(2) || 0}
              </div>
              <p className="text-xs text-warning mt-1">
                Total savings
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Fabric by Color */}
        <Card>
          <CardHeader>
            <CardTitle>Fabric Inventory by Color</CardTitle>
            <CardDescription>
              Available fabric grouped by color for patchwork and mixed designs
            </CardDescription>
          </CardHeader>
          <CardContent>
            {fabricsByColor.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No fabric available. Add fabric to your inventory to get started.
              </p>
            ) : (
              <div className="space-y-3">
                {fabricsByColor.map((group, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg border border-border">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-8 h-8 rounded-full border-2 border-border"
                        style={{ 
                          backgroundColor: group.color.toLowerCase().includes('white') ? '#ffffff' : 
                                         group.color.toLowerCase().includes('black') ? '#000000' :
                                         group.color.toLowerCase().includes('red') ? '#ef4444' :
                                         group.color.toLowerCase().includes('blue') ? '#3b82f6' :
                                         group.color.toLowerCase().includes('green') ? '#10b981' :
                                         group.color.toLowerCase().includes('yellow') ? '#eab308' :
                                         group.color.toLowerCase().includes('purple') ? '#a855f7' :
                                         group.color.toLowerCase().includes('pink') ? '#ec4899' :
                                         group.color.toLowerCase().includes('orange') ? '#f97316' :
                                         '#6b7280'
                        }}
                      />
                      <div>
                        <p className="font-medium text-foreground">{group.color}</p>
                        <p className="text-xs text-muted-foreground">
                          {group.fabricCount} piece{group.fabricCount > 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-foreground">{group.totalMeters.toFixed(1)}m</p>
                      <p className="text-xs text-muted-foreground">total length</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Suggestions for Waste Fabric */}
        {fabricsByColor.length > 1 && (
          <Card className="border-primary">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                <CardTitle>AI Design Suggestions</CardTitle>
              </div>
              <CardDescription>
                Creative ways to use your available fabric inventory
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {fabricsByColor.slice(0, 3).map((group, index) => {
                  const possibleBlouses = Math.floor(group.totalMeters / 0.8);
                  const possibleKidsDress = Math.floor(group.totalMeters / 1.5);
                  
                  return (
                    <div key={index} className="p-4 rounded-lg bg-accent">
                      <p className="font-medium text-foreground mb-2">
                        Using {group.color} fabric ({group.totalMeters.toFixed(1)}m):
                      </p>
                      <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                        {possibleBlouses > 0 && (
                          <li>• Create {possibleBlouses} blouse{possibleBlouses > 1 ? 's' : ''}</li>
                        )}
                        {possibleKidsDress > 0 && (
                          <li>• Create {possibleKidsDress} kids dress{possibleKidsDress > 1 ? 'es' : ''}</li>
                        )}
                        {group.totalMeters < 0.8 && (
                          <li>• Save for patchwork or embellishments</li>
                        )}
                      </ul>
                    </div>
                  );
                })}

                {fabricsByColor.length >= 2 && (
                  <div className="p-4 rounded-lg bg-primary/10 border border-primary">
                    <p className="font-medium text-primary mb-2">
                      💡 Patchwork Design Suggestion:
                    </p>
                    <p className="text-sm text-foreground">
                      Combine {fabricsByColor[0].color} + {fabricsByColor[1].color} fabrics to create 
                      unique patchwork designs for blouses, kids dresses, or decorative items.
                    </p>
                  </div>
                )}
              </div>

              <Link to="/recommendations">
                <Button className="w-full mt-4">
                  <Sparkles className="w-4 h-4 mr-2" />
                  View All AI Recommendations
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Recent Production */}
        {recentProduction.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recent Production</CardTitle>
              <CardDescription>Latest garments produced</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentProduction.map((record) => {
                  const template = garmentTemplates.find(t => t.id === record.garment_template_id);
                  return (
                    <div key={record.id} className="flex items-center justify-between p-3 rounded-lg border border-border">
                      <div>
                        <p className="font-medium text-foreground">{template?.name || 'Unknown Garment'}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(record.production_date).toLocaleDateString()} • Qty: {record.quantity}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-foreground">
                          {record.fabric_used_meters.toFixed(1)}m used
                        </p>
                        <p className="text-xs text-primary">
                          {record.fabric_saved_meters.toFixed(1)}m saved
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
    <HelpButton page="dashboard" />

    {/* Fabric Merge Demo Dialog */}
    {selectedGarment && (
      <FabricMergeDemo
        open={showMergeDemo}
        onClose={() => {
          setShowMergeDemo(false);
          setSelectedGarment(null);
        }}
        garmentName={selectedGarment.name}
        requiredMeters={selectedGarment.requiredMeters}
        selectedFabrics={selectedGarment.fabrics}
      />
    )}
    </TutorialProvider>
  );
}
