import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getAvailableFabrics, getGarmentTemplates } from '@/db/api';
import type { Fabric, GarmentTemplate, FabricRecommendation } from '@/types/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Sparkles, TrendingUp, Scissors, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

// AI Optimization Algorithm
function generateRecommendations(
  fabrics: Fabric[],
  templates: GarmentTemplate[]
): FabricRecommendation[] {
  const recommendations: FabricRecommendation[] = [];

  for (const fabric of fabrics) {
    if (!fabric.is_available) continue;

    const fabricArea = fabric.length_meters * fabric.width_meters;

    for (const template of templates) {
      // Check if fabric width meets minimum requirement
      if (fabric.width_meters < template.min_width_meters) continue;

      // Calculate how many garments can be made
      const quantity = Math.floor(fabric.length_meters / template.fabric_required_meters);
      
      if (quantity > 0) {
        const fabricUsed = quantity * template.fabric_required_meters * fabric.width_meters;
        const fabricRemaining = fabricArea - fabricUsed;
        const wastePercentage = (fabricRemaining / fabricArea) * 100;

        recommendations.push({
          fabric,
          template,
          quantity,
          fabricUsed,
          fabricRemaining,
          wastePercentage,
        });
      }
    }
  }

  // Sort by waste percentage (ascending) - minimize waste
  return recommendations.sort((a, b) => a.wastePercentage - b.wastePercentage);
}

// Group fabrics by similarity
function groupSimilarFabrics(fabrics: Fabric[]): Fabric[][] {
  const groups: Map<string, Fabric[]> = new Map();

  for (const fabric of fabrics) {
    const key = `${fabric.fabric_type}-${fabric.color}`;
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key)!.push(fabric);
  }

  return Array.from(groups.values()).filter(group => group.length > 1);
}

export default function AIRecommendations() {
  const { user } = useAuth();
  const [fabrics, setFabrics] = useState<Fabric[]>([]);
  const [templates, setTemplates] = useState<GarmentTemplate[]>([]);
  const [recommendations, setRecommendations] = useState<FabricRecommendation[]>([]);
  const [similarGroups, setSimilarGroups] = useState<Fabric[][]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;
    try {
      const [fabricsData, templatesData] = await Promise.all([
        getAvailableFabrics(user.id),
        getGarmentTemplates(),
      ]);

      setFabrics(fabricsData);
      setTemplates(templatesData);

      // Generate AI recommendations
      const recs = generateRecommendations(fabricsData, templatesData);
      setRecommendations(recs.slice(0, 20)); // Top 20 recommendations

      // Group similar fabrics
      const groups = groupSimilarFabrics(fabricsData);
      setSimilarGroups(groups);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="section-modern mesh-gradient min-h-screen scroll-modern">
        <Skeleton className="h-8 w-64 bg-muted" />
        <div className="bento-grid gap-4 lg:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-48 bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="section-modern mesh-gradient min-h-screen scroll-modern">
      <div>
        <h1 className="text-display gradient-text sparkle text-modern">AI Recommendations</h1>
        <p className="text-muted-foreground mt-1 text-lg fade-in delay-100">
          Intelligent fabric optimization and design suggestions
        </p>
      </div>

      {fabrics.length === 0 ? (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>No Fabrics Available</AlertTitle>
          <AlertDescription>
            Add fabrics to your inventory to get AI-powered recommendations.
          </AlertDescription>
        </Alert>
      ) : (
        <>
          {/* Summary Stats */}
          <div className="bento-grid gap-4 md:grid-cols-3">
            <Card className="glass-card rounded-modern elevation-3 hover-glow slide-in-up">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Available Fabrics</CardTitle>
                <Sparkles className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{fabrics.length}</div>
                <p className="text-xs text-muted-foreground mt-1 text-lg fade-in delay-100">
                  Ready for production
                </p>
              </CardContent>
            </Card>

            <Card className="glass-card rounded-modern elevation-3 hover-glow slide-in-up">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Recommendations</CardTitle>
                <TrendingUp className="h-4 w-4 text-secondary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{recommendations.length}</div>
                <p className="text-xs text-muted-foreground mt-1 text-lg fade-in delay-100">
                  Optimal combinations found
                </p>
              </CardContent>
            </Card>

            <Card className="glass-card rounded-modern elevation-3 hover-glow slide-in-up">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Similar Groups</CardTitle>
                <Scissors className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{similarGroups.length}</div>
                <p className="text-xs text-muted-foreground mt-1 text-lg fade-in delay-100">
                  Fabric combinations
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Top Recommendations */}
          <Card className="glass-card rounded-modern elevation-3 hover-glow slide-in-up">
            <CardHeader>
              <CardTitle>Top Recommendations</CardTitle>
              <CardDescription>
                Optimized fabric-garment combinations with minimal waste
              </CardDescription>
            </CardHeader>
            <CardContent>
              {recommendations.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No suitable combinations found. Try adding more fabrics or check fabric dimensions.
                </p>
              ) : (
                <div className="space-y-4">
                  {recommendations.slice(0, 10).map((rec, index) => (
                    <div
                      key={`${rec.fabric.id}-${rec.template.id}`}
                      className="p-4 rounded-lg border border-border bg-card hover:bg-accent transition-colors"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="outline" className="bg-primary text-primary-foreground">
                              #{index + 1}
                            </Badge>
                            <h3 className="font-semibold text-foreground">{rec.template.name}</h3>
                          </div>
                          <p className="text-sm text-muted-foreground capitalize">
                            {rec.fabric.fabric_type} - {rec.fabric.color}
                            {rec.fabric.pattern && ` (${rec.fabric.pattern})`}
                          </p>
                        </div>
                        <Badge 
                          variant={rec.wastePercentage < 10 ? 'default' : rec.wastePercentage < 20 ? 'secondary' : 'outline'}
                        >
                          {rec.wastePercentage.toFixed(1)}% waste
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Quantity</p>
                          <p className="font-medium text-foreground">{rec.quantity} pieces</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Fabric Used</p>
                          <p className="font-medium text-foreground">{rec.fabricUsed.toFixed(2)} m²</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Remaining</p>
                          <p className="font-medium text-foreground">{rec.fabricRemaining.toFixed(2)} m²</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Efficiency</p>
                          <p className="font-medium text-primary">
                            {(100 - rec.wastePercentage).toFixed(1)}%
                          </p>
                        </div>
                      </div>

                      {rec.template.description && (
                        <p className="text-xs text-muted-foreground mt-3">
                          {rec.template.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Similar Fabric Groups */}
          {similarGroups.length > 0 && (
            <Card className="glass-card rounded-modern elevation-3 hover-glow slide-in-up">
              <CardHeader>
                <CardTitle>Similar Fabric Groups</CardTitle>
                <CardDescription>
                  Fabrics that can be combined for larger projects
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {similarGroups.map((group, index) => {
                    const totalArea = group.reduce(
                      (sum, f) => sum + (f.length_meters * f.width_meters),
                      0
                    );
                    return (
                      <div
                        key={index}
                        className="p-4 rounded-lg border border-border bg-card"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-semibold text-foreground capitalize">
                            {group[0].fabric_type} - {group[0].color}
                          </h3>
                          <Badge variant="secondary">
                            {group.length} pieces
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Total Area</p>
                            <p className="font-medium text-foreground">{totalArea.toFixed(2)} m²</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Average Size</p>
                            <p className="font-medium text-foreground">
                              {(totalArea / group.length).toFixed(2)} m²
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {group.map((fabric) => (
                            <Badge key={fabric.id} variant="outline" className="text-xs">
                              {fabric.length_meters}m × {fabric.width_meters}m
                            </Badge>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
