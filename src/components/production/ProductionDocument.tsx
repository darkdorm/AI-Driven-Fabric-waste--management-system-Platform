import { useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Download, Printer, FileText, Leaf, Sparkles } from 'lucide-react';
import type { ProductionRecord, Fabric, GarmentTemplate } from '@/types/types';

interface ProductionDocumentProps {
  production: ProductionRecord;
  fabricsUsed: Fabric[];
  garmentTemplate?: GarmentTemplate;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ProductionDocument({ production, fabricsUsed, garmentTemplate, open, onOpenChange }: ProductionDocumentProps) {
  const documentRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // In a real app, you'd generate a PDF here
    // For now, we'll just print
    window.print();
  };

  const totalFabricUsed = fabricsUsed.reduce((sum, fabric) => {
    return sum + (fabric.length_meters * fabric.width_meters);
  }, 0);

  const wasteReduced = production.fabric_saved_meters || (totalFabricUsed * 0.15); // Use saved meters or assume 15%
  const costSavings = production.cost_reduction || (wasteReduced * 500); // Use actual or estimate

  const garmentName = garmentTemplate?.garment_type || 'Garment';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto glass-card rounded-modern-lg scroll-modern">
        <DialogHeader>
          <DialogTitle className="text-modern gradient-text flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Sustainable Production Document
          </DialogTitle>
        </DialogHeader>

        {/* Action Buttons */}
        <div className="flex gap-2 print:hidden">
          <Button onClick={handlePrint} className="btn-modern rounded-modern hover-glow">
            <Printer className="w-4 h-4 mr-2" />
            Print
          </Button>
          <Button onClick={handleDownload} variant="outline" className="btn-modern rounded-modern hover-glow">
            <Download className="w-4 h-4 mr-2" />
            Download PDF
          </Button>
        </div>

        {/* Document Content */}
        <div ref={documentRef} className="space-y-6 p-6 bg-background rounded-modern">
          {/* Header */}
          <div className="text-center space-y-2 border-b-2 border-primary pb-6">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Leaf className="w-8 h-8 text-primary" />
              <Sparkles className="w-6 h-6 text-secondary" />
            </div>
            <h1 className="text-3xl font-bold gradient-text">Sustainable Dress Production Report</h1>
            <p className="text-muted-foreground">AI-Driven Fabric Optimization Platform</p>
            <p className="text-sm text-muted-foreground">
              Generated on {new Date(production.production_date).toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>

          {/* Production Details */}
          <Card className="glass-card rounded-modern elevation-2">
            <CardContent className="pt-6">
              <h2 className="text-xl font-bold text-primary mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Production Details
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Garment Type</p>
                  <p className="font-semibold capitalize">{garmentName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Quantity Produced</p>
                  <p className="font-semibold">{production.quantity}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Production Date</p>
                  <p className="font-semibold">{new Date(production.production_date).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <p className="font-semibold text-success">Completed ✓</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Before: Waste Fabrics Used */}
          <Card className="glass-card rounded-modern elevation-2">
            <CardContent className="pt-6">
              <h2 className="text-xl font-bold text-secondary mb-4">📦 Before: Waste Fabrics Used</h2>
              <div className="space-y-4">
                {fabricsUsed.map((fabric, index) => (
                  <div key={fabric.id} className="flex items-start gap-4 p-4 bg-muted/50 rounded-modern">
                    <div className="w-20 h-20 rounded-modern overflow-hidden flex-shrink-0">
                      <img 
                        src="https://miaoda-site-img.s3cdn.medo.dev/images/a3d67bc8-da97-464f-8473-5ca3880975f4.jpg" 
                        alt={`Fabric ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold capitalize">{fabric.fabric_type} - {fabric.color}</h3>
                      <p className="text-sm text-muted-foreground">Pattern: {fabric.pattern}</p>
                      <p className="text-sm text-muted-foreground">
                        Dimensions: {fabric.length_meters}m × {fabric.width_meters}m 
                        ({(fabric.length_meters * fabric.width_meters).toFixed(2)} m²)
                      </p>
                      {fabric.client_name && (
                        <p className="text-sm text-muted-foreground">Client: {fabric.client_name}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 p-4 bg-primary/10 rounded-modern">
                <p className="font-semibold">Total Fabric Used: {totalFabricUsed.toFixed(2)} m²</p>
              </div>
            </CardContent>
          </Card>

          {/* After: Final Product */}
          <Card className="glass-card rounded-modern elevation-2">
            <CardContent className="pt-6">
              <h2 className="text-xl font-bold text-success mb-4">✨ After: Final Product</h2>
              <div className="flex items-start gap-6">
                <div className="w-48 h-64 rounded-modern overflow-hidden flex-shrink-0">
                  <img 
                    src="https://miaoda-site-img.s3cdn.medo.dev/images/58abdcf0-6c3c-4e26-aa62-3046992757c7.jpg" 
                    alt="Finished Dress"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 space-y-3">
                  <h3 className="text-2xl font-bold capitalize">{garmentName}</h3>
                  <p className="text-muted-foreground">
                    A beautiful {garmentName} created from waste fabrics, demonstrating sustainable fashion practices.
                  </p>
                  <div className="grid grid-cols-2 gap-3 mt-4">
                    <div className="p-3 bg-success/10 rounded-modern">
                      <p className="text-sm text-muted-foreground">Fabrics Combined</p>
                      <p className="text-xl font-bold text-success">{fabricsUsed.length}</p>
                    </div>
                    <div className="p-3 bg-primary/10 rounded-modern">
                      <p className="text-sm text-muted-foreground">Quantity</p>
                      <p className="text-xl font-bold text-primary">{production.quantity}</p>
                    </div>
                  </div>
                  {production.notes && (
                    <div className="mt-4 p-3 bg-muted/50 rounded-modern">
                      <p className="text-sm font-semibold mb-1">Production Notes:</p>
                      <p className="text-sm text-muted-foreground">{production.notes}</p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Sustainability Metrics */}
          <Card className="glass-card rounded-modern elevation-2 border-success">
            <CardContent className="pt-6">
              <h2 className="text-xl font-bold text-success mb-4 flex items-center gap-2">
                <Leaf className="w-5 h-5" />
                Sustainability Impact
              </h2>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-success/10 rounded-modern">
                  <p className="text-3xl font-bold text-success">{wasteReduced.toFixed(2)} m²</p>
                  <p className="text-sm text-muted-foreground mt-1">Waste Reduced</p>
                </div>
                <div className="text-center p-4 bg-primary/10 rounded-modern">
                  <p className="text-3xl font-bold text-primary">₹{costSavings.toFixed(0)}</p>
                  <p className="text-sm text-muted-foreground mt-1">Cost Savings</p>
                </div>
                <div className="text-center p-4 bg-secondary/10 rounded-modern">
                  <p className="text-3xl font-bold text-secondary">{(wasteReduced * 2.5).toFixed(1)} kg</p>
                  <p className="text-sm text-muted-foreground mt-1">CO₂ Saved</p>
                </div>
              </div>
              <div className="mt-6 p-4 bg-gradient-to-r from-success/20 to-primary/20 rounded-modern">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  Environmental Benefits
                </h3>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>✓ Diverted {totalFabricUsed.toFixed(2)} m² of fabric from landfills</li>
                  <li>✓ Reduced water consumption by approximately {(totalFabricUsed * 100).toFixed(0)} liters</li>
                  <li>✓ Prevented {(wasteReduced * 2.5).toFixed(1)} kg of CO₂ emissions</li>
                  <li>✓ Promoted circular economy and sustainable fashion practices</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Footer */}
          <div className="text-center text-sm text-muted-foreground border-t pt-4">
            <p>This document was automatically generated by the AI-Driven Fabric Optimization Platform</p>
            <p className="mt-1">© 2025 AI Fabric Optimization - Sustainable Apparel Design</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
