import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, Scissors, Layers, Ruler, CheckCircle2, Sparkles } from 'lucide-react';
import type { Fabric } from '@/types/types';

interface FabricMergeDemoProps {
  open: boolean;
  onClose: () => void;
  garmentName: string;
  requiredMeters: number;
  selectedFabrics: Fabric[];
}

export default function FabricMergeDemo({ open, onClose, garmentName, requiredMeters, selectedFabrics }: FabricMergeDemoProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    {
      title: 'Select Fabric Pieces',
      icon: Layers,
      description: 'Gather all available fabric pieces that match in color and type',
      action: 'Sorting and selecting compatible fabrics',
      color: 'bg-blue-500',
    },
    {
      title: 'Measure & Calculate',
      icon: Ruler,
      description: 'Measure each piece and calculate total available fabric',
      action: `Need ${requiredMeters}m for ${garmentName}`,
      color: 'bg-purple-500',
    },
    {
      title: 'Plan Layout',
      icon: Sparkles,
      description: 'AI suggests optimal cutting pattern to minimize waste',
      action: 'Creating efficient layout pattern',
      color: 'bg-pink-500',
    },
    {
      title: 'Cut Pieces',
      icon: Scissors,
      description: 'Cut fabric pieces according to pattern template',
      action: 'Cutting pattern pieces from fabric',
      color: 'bg-orange-500',
    },
    {
      title: 'Merge & Stitch',
      icon: Layers,
      description: 'Join fabric pieces together with proper seam allowance',
      action: 'Stitching pieces into complete garment',
      color: 'bg-green-500',
    },
    {
      title: 'Complete!',
      icon: CheckCircle2,
      description: `${garmentName} ready from waste fabric pieces`,
      action: 'Zero waste achieved!',
      color: 'bg-emerald-500',
    },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleReset = () => {
    setCurrentStep(0);
  };

  const totalAvailable = selectedFabrics.reduce((sum, f) => sum + f.length_meters, 0);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl gradient-text">
            AI Fabric Merge Demonstration
          </DialogTitle>
          <DialogDescription>
            See how waste fabric pieces are combined to create {garmentName}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Fabric Summary */}
          <Card className="glass-card">
            <CardContent className="pt-6">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-sm text-muted-foreground">Available Fabric</p>
                  <p className="text-2xl font-bold text-primary">{totalAvailable.toFixed(1)}m</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Required</p>
                  <p className="text-2xl font-bold text-secondary">{requiredMeters}m</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Fabric Pieces</p>
                  <p className="text-2xl font-bold text-accent">{selectedFabrics.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Animated Flowchart */}
          <div className="relative">
            {/* Progress Bar */}
            <div className="absolute top-12 left-0 right-0 h-1 bg-muted mx-12">
              <div 
                className="h-full bg-primary transition-all duration-500 ease-in-out"
                style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
              />
            </div>

            {/* Steps */}
            <div className="grid grid-cols-6 gap-2">
              {steps.map((step, index) => {
                const Icon = step.icon;
                const isActive = index === currentStep;
                const isCompleted = index < currentStep;
                
                return (
                  <div key={index} className="flex flex-col items-center">
                    <div
                      className={`
                        w-20 h-20 rounded-full flex items-center justify-center
                        transition-all duration-500 ease-in-out
                        ${isActive ? `${step.color} scale-110 shadow-lg animate-pulse` : ''}
                        ${isCompleted ? 'bg-green-500' : ''}
                        ${!isActive && !isCompleted ? 'bg-muted' : ''}
                      `}
                    >
                      <Icon className={`w-8 h-8 ${isActive || isCompleted ? 'text-white' : 'text-muted-foreground'}`} />
                    </div>
                    <p className={`text-xs text-center mt-2 font-medium ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                      {step.title}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Current Step Details */}
          <Card className="glass-card border-2 border-primary">
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-full ${steps[currentStep].color} flex items-center justify-center`}>
                    {(() => {
                      const Icon = steps[currentStep].icon;
                      return <Icon className="w-6 h-6 text-white" />;
                    })()}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{steps[currentStep].title}</h3>
                    <p className="text-sm text-muted-foreground">{steps[currentStep].action}</p>
                  </div>
                </div>
                
                <p className="text-base">{steps[currentStep].description}</p>

                {/* Visual Demonstration */}
                <div className="bg-muted/50 rounded-lg p-6 min-h-[200px] flex items-center justify-center">
                  {currentStep === 0 && (
                    <div className="grid grid-cols-4 gap-3">
                      {selectedFabrics.slice(0, 8).map((fabric, idx) => (
                        <div
                          key={idx}
                          className="w-16 h-16 rounded-lg shadow-md animate-bounce-in"
                          style={{ 
                            backgroundColor: fabric.color || '#ccc',
                            animationDelay: `${idx * 100}ms`
                          }}
                        >
                          <div className="w-full h-full flex items-center justify-center text-xs text-white font-bold bg-black/20 rounded-lg">
                            {fabric.length_meters}m
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {currentStep === 1 && (
                    <div className="flex items-center gap-4">
                      {selectedFabrics.slice(0, 3).map((fabric, idx) => (
                        <div key={idx} className="flex items-center gap-2 animate-slide-in-left" style={{ animationDelay: `${idx * 200}ms` }}>
                          <div
                            className="w-20 h-20 rounded-lg shadow-md"
                            style={{ backgroundColor: fabric.color || '#ccc' }}
                          />
                          <span className="text-lg font-bold">+</span>
                        </div>
                      ))}
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold">=</span>
                        <div className="text-center">
                          <p className="text-3xl font-bold text-primary">{totalAvailable.toFixed(1)}m</p>
                          <p className="text-sm text-muted-foreground">Total Available</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {currentStep === 2 && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <div className="w-32 h-40 border-2 border-dashed border-primary rounded-lg flex items-center justify-center animate-pulse">
                            <span className="text-sm font-medium">Front Panel</span>
                          </div>
                          <div className="w-32 h-40 border-2 border-dashed border-secondary rounded-lg flex items-center justify-center animate-pulse" style={{ animationDelay: '200ms' }}>
                            <span className="text-sm font-medium">Back Panel</span>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="w-32 h-20 border-2 border-dashed border-accent rounded-lg flex items-center justify-center animate-pulse" style={{ animationDelay: '400ms' }}>
                            <span className="text-sm font-medium">Sleeves</span>
                          </div>
                          <div className="w-32 h-16 border-2 border-dashed border-pink-500 rounded-lg flex items-center justify-center animate-pulse" style={{ animationDelay: '600ms' }}>
                            <span className="text-sm font-medium">Collar</span>
                          </div>
                        </div>
                      </div>
                      <Sparkles className="absolute top-2 right-2 w-8 h-8 text-yellow-500 animate-spin-slow" />
                    </div>
                  )}

                  {currentStep === 3 && (
                    <div className="relative">
                      <Scissors className="w-24 h-24 text-orange-500 animate-wiggle" />
                      <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-sm font-medium text-orange-500">
                        Cutting in progress...
                      </div>
                    </div>
                  )}

                  {currentStep === 4 && (
                    <div className="flex items-center gap-6">
                      <div className="w-24 h-32 bg-primary/20 border-2 border-primary rounded-lg animate-slide-in-left" />
                      <ArrowRight className="w-8 h-8 text-primary animate-pulse" />
                      <div className="w-24 h-32 bg-secondary/20 border-2 border-secondary rounded-lg animate-slide-in-right" />
                      <ArrowRight className="w-8 h-8 text-secondary animate-pulse" style={{ animationDelay: '200ms' }} />
                      <div className="w-32 h-40 bg-gradient-to-br from-primary/30 to-secondary/30 border-2 border-green-500 rounded-lg animate-bounce-in flex items-center justify-center">
                        <Layers className="w-12 h-12 text-green-500" />
                      </div>
                    </div>
                  )}

                  {currentStep === 5 && (
                    <div className="text-center space-y-4 animate-bounce-in">
                      <CheckCircle2 className="w-24 h-24 text-green-500 mx-auto animate-pulse" />
                      <div>
                        <h4 className="text-2xl font-bold text-green-600">{garmentName} Complete!</h4>
                        <p className="text-muted-foreground">Created from {selectedFabrics.length} waste fabric pieces</p>
                        <p className="text-sm text-green-600 font-medium mt-2">
                          ♻️ {(totalAvailable - requiredMeters).toFixed(2)}m fabric saved for future use
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Navigation Buttons */}
          <div className="flex justify-between items-center">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 0}
            >
              Previous
            </Button>

            <div className="text-sm text-muted-foreground">
              Step {currentStep + 1} of {steps.length}
            </div>

            {currentStep < steps.length - 1 ? (
              <Button onClick={handleNext}>
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleReset}>
                  Restart Demo
                </Button>
                <Button onClick={onClose}>
                  Close
                </Button>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
