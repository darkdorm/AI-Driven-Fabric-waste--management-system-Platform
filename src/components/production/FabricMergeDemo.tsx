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
                    <div className="relative w-full min-h-[300px] bg-gradient-to-br from-pink-50 to-purple-50 dark:from-pink-950/20 dark:to-purple-950/20 rounded-lg p-6 flex items-center justify-center overflow-hidden">
                      {/* Fabric Layout Background */}
                      <div className="absolute inset-0 opacity-10">
                        <div className="grid grid-cols-8 grid-rows-8 h-full w-full">
                          {[...Array(64)].map((_, i) => (
                            <div key={i} className="border border-gray-300" />
                          ))}
                        </div>
                      </div>

                      {/* AI Planning Animation */}
                      <div className="relative z-10 w-full max-w-2xl">
                        <div className="flex items-center justify-center mb-4">
                          <Sparkles className="w-8 h-8 text-pink-500 animate-spin-slow mr-2" />
                          <span className="text-lg font-bold text-pink-600 dark:text-pink-400">AI Optimizing Layout...</span>
                          <Sparkles className="w-8 h-8 text-pink-500 animate-spin-slow ml-2" />
                        </div>

                        {/* Fabric Pieces with Pattern Overlay */}
                        <div className="grid grid-cols-2 gap-6">
                          {/* Left Fabric Piece */}
                          <div className="relative">
                            <div 
                              className="w-full h-64 rounded-lg shadow-lg animate-slide-in-left"
                              style={{ 
                                backgroundColor: selectedFabrics[0]?.color || '#e0e0e0',
                                animationDelay: '0ms'
                              }}
                            >
                              {/* Pattern pieces overlaid on fabric */}
                              <svg className="w-full h-full" viewBox="0 0 200 300">
                                {/* Front Panel Pattern */}
                                <path
                                  d="M 20 20 L 180 20 L 180 200 L 100 220 L 20 200 Z"
                                  fill="none"
                                  stroke="white"
                                  strokeWidth="3"
                                  strokeDasharray="10,5"
                                  className="animate-pulse"
                                  style={{ animationDelay: '300ms' }}
                                />
                                <text x="100" y="120" fill="white" fontSize="16" textAnchor="middle" fontWeight="bold">
                                  Front Panel
                                </text>
                                
                                {/* Sleeve Pattern */}
                                <path
                                  d="M 20 220 L 90 220 L 90 280 L 20 280 Z"
                                  fill="none"
                                  stroke="white"
                                  strokeWidth="3"
                                  strokeDasharray="10,5"
                                  className="animate-pulse"
                                  style={{ animationDelay: '600ms' }}
                                />
                                <text x="55" y="255" fill="white" fontSize="12" textAnchor="middle" fontWeight="bold">
                                  Sleeve
                                </text>
                              </svg>
                            </div>
                            <div className="absolute -top-2 -right-2 bg-primary text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg animate-bounce-in">
                              Piece 1
                            </div>
                          </div>

                          {/* Right Fabric Piece */}
                          <div className="relative">
                            <div 
                              className="w-full h-64 rounded-lg shadow-lg animate-slide-in-right"
                              style={{ 
                                backgroundColor: selectedFabrics[1]?.color || selectedFabrics[0]?.color || '#d0d0d0',
                                animationDelay: '200ms'
                              }}
                            >
                              {/* Pattern pieces overlaid on fabric */}
                              <svg className="w-full h-full" viewBox="0 0 200 300">
                                {/* Back Panel Pattern */}
                                <path
                                  d="M 20 20 L 180 20 L 180 200 L 100 220 L 20 200 Z"
                                  fill="none"
                                  stroke="white"
                                  strokeWidth="3"
                                  strokeDasharray="10,5"
                                  className="animate-pulse"
                                  style={{ animationDelay: '400ms' }}
                                />
                                <text x="100" y="120" fill="white" fontSize="16" textAnchor="middle" fontWeight="bold">
                                  Back Panel
                                </text>
                                
                                {/* Collar Pattern */}
                                <path
                                  d="M 110 220 L 180 220 L 180 260 L 110 260 Z"
                                  fill="none"
                                  stroke="white"
                                  strokeWidth="3"
                                  strokeDasharray="10,5"
                                  className="animate-pulse"
                                  style={{ animationDelay: '700ms' }}
                                />
                                <text x="145" y="245" fill="white" fontSize="12" textAnchor="middle" fontWeight="bold">
                                  Collar
                                </text>
                              </svg>
                            </div>
                            <div className="absolute -top-2 -right-2 bg-secondary text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg animate-bounce-in" style={{ animationDelay: '200ms' }}>
                              Piece 2
                            </div>
                          </div>
                        </div>

                        {/* Optimization Stats */}
                        <div className="mt-6 grid grid-cols-3 gap-4 text-center">
                          <div className="bg-white/80 dark:bg-gray-800/80 rounded-lg p-3 animate-bounce-in" style={{ animationDelay: '800ms' }}>
                            <p className="text-2xl font-bold text-green-600">95%</p>
                            <p className="text-xs text-muted-foreground">Fabric Used</p>
                          </div>
                          <div className="bg-white/80 dark:bg-gray-800/80 rounded-lg p-3 animate-bounce-in" style={{ animationDelay: '900ms' }}>
                            <p className="text-2xl font-bold text-blue-600">4</p>
                            <p className="text-xs text-muted-foreground">Pattern Pieces</p>
                          </div>
                          <div className="bg-white/80 dark:bg-gray-800/80 rounded-lg p-3 animate-bounce-in" style={{ animationDelay: '1000ms' }}>
                            <p className="text-2xl font-bold text-purple-600">5%</p>
                            <p className="text-xs text-muted-foreground">Waste</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {currentStep === 3 && (
                    <div className="relative w-full min-h-[300px] bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20 rounded-lg p-6 flex items-center justify-center overflow-hidden">
                      {/* Cutting Mat Background */}
                      <div className="absolute inset-0 opacity-20">
                        <div className="grid grid-cols-12 grid-rows-12 h-full w-full">
                          {[...Array(144)].map((_, i) => (
                            <div key={i} className="border border-gray-400" />
                          ))}
                        </div>
                      </div>

                      <div className="relative z-10 w-full max-w-2xl">
                        <div className="flex items-center justify-center mb-6">
                          <Scissors className="w-10 h-10 text-orange-500 animate-wiggle mr-3" />
                          <span className="text-lg font-bold text-orange-600 dark:text-orange-400">Cutting Pattern Pieces...</span>
                        </div>

                        {/* Animated Cutting Process */}
                        <div className="space-y-6">
                          {/* Fabric with Cutting Lines */}
                          <div className="relative">
                            <div 
                              className="w-full h-48 rounded-lg shadow-lg relative overflow-hidden"
                              style={{ backgroundColor: selectedFabrics[0]?.color || '#e0e0e0' }}
                            >
                              {/* Cutting Lines Animation */}
                              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 200">
                                {/* Horizontal cutting line */}
                                <line
                                  x1="0"
                                  y1="100"
                                  x2="400"
                                  y2="100"
                                  stroke="red"
                                  strokeWidth="2"
                                  strokeDasharray="400"
                                  strokeDashoffset="400"
                                  className="animate-draw-line"
                                />
                                
                                {/* Vertical cutting line */}
                                <line
                                  x1="200"
                                  y1="0"
                                  x2="200"
                                  y2="200"
                                  stroke="red"
                                  strokeWidth="2"
                                  strokeDasharray="200"
                                  strokeDashoffset="200"
                                  className="animate-draw-line"
                                  style={{ animationDelay: '1s' }}
                                />

                                {/* Scissors Icon Moving Along Path */}
                                <g className="animate-scissors-move">
                                  <circle cx="50" cy="100" r="8" fill="orange" opacity="0.8" />
                                  <text x="50" y="105" fontSize="12" textAnchor="middle">✂️</text>
                                </g>
                              </svg>

                              {/* Pattern Piece Labels */}
                              <div className="absolute top-4 left-4 bg-white/90 px-2 py-1 rounded text-xs font-bold animate-bounce-in">
                                Front
                              </div>
                              <div className="absolute top-4 right-4 bg-white/90 px-2 py-1 rounded text-xs font-bold animate-bounce-in" style={{ animationDelay: '500ms' }}>
                                Back
                              </div>
                              <div className="absolute bottom-4 left-4 bg-white/90 px-2 py-1 rounded text-xs font-bold animate-bounce-in" style={{ animationDelay: '1000ms' }}>
                                Sleeve 1
                              </div>
                              <div className="absolute bottom-4 right-4 bg-white/90 px-2 py-1 rounded text-xs font-bold animate-bounce-in" style={{ animationDelay: '1500ms' }}>
                                Sleeve 2
                              </div>
                            </div>
                          </div>

                          {/* Cut Pieces Separating */}
                          <div className="grid grid-cols-4 gap-3">
                            <div 
                              className="h-24 rounded-lg shadow-md flex items-center justify-center text-xs font-bold text-white animate-separate-piece"
                              style={{ 
                                backgroundColor: selectedFabrics[0]?.color || '#e0e0e0',
                                animationDelay: '2s'
                              }}
                            >
                              Front
                            </div>
                            <div 
                              className="h-24 rounded-lg shadow-md flex items-center justify-center text-xs font-bold text-white animate-separate-piece"
                              style={{ 
                                backgroundColor: selectedFabrics[0]?.color || '#e0e0e0',
                                animationDelay: '2.2s'
                              }}
                            >
                              Back
                            </div>
                            <div 
                              className="h-24 rounded-lg shadow-md flex items-center justify-center text-xs font-bold text-white animate-separate-piece"
                              style={{ 
                                backgroundColor: selectedFabrics[0]?.color || '#e0e0e0',
                                animationDelay: '2.4s'
                              }}
                            >
                              Sleeve 1
                            </div>
                            <div 
                              className="h-24 rounded-lg shadow-md flex items-center justify-center text-xs font-bold text-white animate-separate-piece"
                              style={{ 
                                backgroundColor: selectedFabrics[0]?.color || '#e0e0e0',
                                animationDelay: '2.6s'
                              }}
                            >
                              Sleeve 2
                            </div>
                          </div>

                          {/* Progress Indicator */}
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
                            <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" style={{ animationDelay: '200ms' }} />
                            <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" style={{ animationDelay: '400ms' }} />
                            <span className="text-sm text-orange-600 font-medium ml-2">Cutting complete!</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {currentStep === 4 && (
                    <div className="relative w-full min-h-[300px] bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 rounded-lg p-6 flex items-center justify-center overflow-hidden">
                      {/* Sewing Machine Background Pattern */}
                      <div className="absolute inset-0 opacity-10">
                        {[...Array(20)].map((_, i) => (
                          <div 
                            key={i} 
                            className="absolute w-full border-t-2 border-dashed border-gray-400"
                            style={{ top: `${i * 5}%` }}
                          />
                        ))}
                      </div>

                      <div className="relative z-10 w-full max-w-2xl">
                        <div className="flex items-center justify-center mb-6">
                          <Layers className="w-10 h-10 text-green-500 animate-pulse mr-3" />
                          <span className="text-lg font-bold text-green-600 dark:text-green-400">Stitching Pieces Together...</span>
                        </div>

                        {/* Stitching Animation */}
                        <div className="space-y-8">
                          {/* Step 1: Join Front and Back */}
                          <div className="flex items-center justify-center gap-4">
                            <div 
                              className="w-32 h-40 rounded-lg shadow-lg flex flex-col items-center justify-center text-white font-bold animate-slide-in-left"
                              style={{ backgroundColor: selectedFabrics[0]?.color || '#e0e0e0' }}
                            >
                              <span className="text-sm">Front</span>
                              <span className="text-xs mt-2">Panel</span>
                            </div>
                            
                            {/* Stitching Line Animation */}
                            <div className="relative">
                              <svg width="60" height="40" viewBox="0 0 60 40">
                                <path
                                  d="M 0 20 L 60 20"
                                  stroke="green"
                                  strokeWidth="3"
                                  strokeDasharray="5,5"
                                  className="animate-stitch"
                                />
                                <text x="30" y="35" fontSize="20" textAnchor="middle">🧵</text>
                              </svg>
                            </div>

                            <div 
                              className="w-32 h-40 rounded-lg shadow-lg flex flex-col items-center justify-center text-white font-bold animate-slide-in-right"
                              style={{ backgroundColor: selectedFabrics[1]?.color || selectedFabrics[0]?.color || '#d0d0d0' }}
                            >
                              <span className="text-sm">Back</span>
                              <span className="text-xs mt-2">Panel</span>
                            </div>
                          </div>

                          {/* Arrow Down */}
                          <div className="flex justify-center">
                            <div className="text-4xl text-green-500 animate-bounce">↓</div>
                          </div>

                          {/* Step 2: Joined Body */}
                          <div className="flex items-center justify-center gap-4">
                            <div 
                              className="w-48 h-48 rounded-lg shadow-xl flex flex-col items-center justify-center text-white font-bold animate-scale-in relative overflow-hidden"
                              style={{ 
                                background: `linear-gradient(90deg, ${selectedFabrics[0]?.color || '#e0e0e0'} 50%, ${selectedFabrics[1]?.color || selectedFabrics[0]?.color || '#d0d0d0'} 50%)`
                              }}
                            >
                              {/* Seam Line */}
                              <div className="absolute inset-y-0 left-1/2 w-1 bg-green-600 animate-pulse" />
                              <span className="text-lg z-10 bg-black/30 px-3 py-1 rounded">Body</span>
                              <span className="text-xs mt-2 z-10 bg-black/30 px-2 py-1 rounded">Joined</span>
                              
                              {/* Stitching dots along seam */}
                              {[...Array(8)].map((_, i) => (
                                <div
                                  key={i}
                                  className="absolute left-1/2 w-2 h-2 bg-yellow-400 rounded-full animate-pulse"
                                  style={{ 
                                    top: `${(i + 1) * 11}%`,
                                    animationDelay: `${i * 100}ms`
                                  }}
                                />
                              ))}
                            </div>

                            {/* Adding Sleeves */}
                            <div className="flex flex-col gap-3">
                              <div 
                                className="w-20 h-24 rounded-lg shadow-md flex items-center justify-center text-white text-xs font-bold animate-slide-in-right"
                                style={{ 
                                  backgroundColor: selectedFabrics[0]?.color || '#e0e0e0',
                                  animationDelay: '1s'
                                }}
                              >
                                Sleeve
                              </div>
                              <div className="text-2xl text-green-500 animate-pulse" style={{ animationDelay: '1s' }}>→</div>
                            </div>
                          </div>

                          {/* Final Assembly */}
                          <div className="flex justify-center">
                            <div className="text-center animate-bounce-in" style={{ animationDelay: '2s' }}>
                              <div className="text-4xl mb-2">👕</div>
                              <p className="text-sm font-bold text-green-600">Garment Taking Shape!</p>
                            </div>
                          </div>
                        </div>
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
