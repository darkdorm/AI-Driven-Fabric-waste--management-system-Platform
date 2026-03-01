import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Scan, Upload, Sparkles, Image as ImageIcon, Loader2, CheckCircle2, Camera } from 'lucide-react';
import { supabase } from '@/db/supabase';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import type { Fabric } from '@/types/types';

export default function AIFabricScanner() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [addingToInventory, setAddingToInventory] = useState(false);
  
  // AI Recommendations state
  const [selectedFabrics, setSelectedFabrics] = useState<Fabric[]>([]);
  const [garmentType, setGarmentType] = useState('');
  const [customQuestion, setCustomQuestion] = useState('');
  const [aiRecommendation, setAiRecommendation] = useState('');
  const [loadingRecommendation, setLoadingRecommendation] = useState(false);
  
  // Visualization state
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [generatingImage, setGeneratingImage] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: 'File too large',
          description: 'Please select an image smaller than 10MB',
          variant: 'destructive',
        });
        return;
      }

      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setAnalysisResult(null);
    }
  };

  const analyzeImage = async () => {
    if (!selectedFile) return;

    setAnalyzing(true);
    try {
      // Convert image to base64
      const reader = new FileReader();
      reader.readAsDataURL(selectedFile);
      
      await new Promise((resolve) => {
        reader.onload = resolve;
      });

      const base64Data = (reader.result as string).split(',')[1];
      const mimeType = selectedFile.type;

      // Call Edge Function
      const { data, error } = await supabase.functions.invoke('analyze-fabric', {
        body: { imageBase64: base64Data, mimeType },
      });

      if (error) throw error;

      if (!data.success) {
        throw new Error(data.error || 'Analysis failed');
      }

      setAnalysisResult(data.analysis);
      toast({
        title: 'Analysis Complete!',
        description: 'AI has successfully analyzed your fabric piece.',
      });

    } catch (error: any) {
      console.error('Analysis error:', error);
      toast({
        title: 'Analysis Failed',
        description: error.message || 'Failed to analyze fabric image',
        variant: 'destructive',
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const addToInventory = async () => {
    if (!analysisResult || !selectedFile || !user) return;

    setAddingToInventory(true);
    try {
      // Upload image to Supabase Storage
      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('fabric-images')
        .upload(filePath, selectedFile);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('fabric-images')
        .getPublicUrl(filePath);

      // Insert fabric into database
      const fabricData = {
        user_id: user.id,
        fabric_type: analysisResult.fabric_type || 'other',
        color: analysisResult.color || 'unknown',
        pattern: analysisResult.pattern || 'plain',
        length_meters: (analysisResult.estimated_length_cm || 100) / 100,
        width_meters: (analysisResult.estimated_width_cm || 100) / 100,
        client_name: null,
        notes: analysisResult.recommendations || '',
        entry_date: new Date().toISOString(),
        is_available: true,
        image_url: urlData.publicUrl,
        ai_analyzed: true,
        ai_dimensions: `${analysisResult.estimated_length_cm}cm x ${analysisResult.estimated_width_cm}cm`,
        ai_shape_description: analysisResult.shape || 'unknown',
        ai_confidence: analysisResult.confidence || 0.8,
      };

      const { error: insertError } = await supabase
        .from('fabrics')
        .insert([fabricData]);

      if (insertError) throw insertError;

      toast({
        title: 'Added to Inventory!',
        description: 'Fabric has been successfully added to your inventory.',
      });

      // Reset form
      setSelectedFile(null);
      setPreviewUrl(null);
      setAnalysisResult(null);

    } catch (error: any) {
      console.error('Add to inventory error:', error);
      toast({
        title: 'Failed to Add',
        description: error.message || 'Failed to add fabric to inventory',
        variant: 'destructive',
      });
    } finally {
      setAddingToInventory(false);
    }
  };

  const askAI = async () => {
    if (selectedFabrics.length === 0 || !garmentType) {
      toast({
        title: 'Missing Information',
        description: 'Please select fabrics and specify garment type',
        variant: 'destructive',
      });
      return;
    }

    setLoadingRecommendation(true);
    try {
      const fabricImages = selectedFabrics
        .filter(f => f.image_url)
        .map(f => f.image_url);

      const fabricDetails = selectedFabrics.map(f => ({
        type: f.fabric_type,
        color: f.color,
        length_meters: f.length_meters,
        width_meters: f.width_meters,
        pattern: f.pattern,
      }));

      const { data, error } = await supabase.functions.invoke('ask-ai-fabric-merge', {
        body: {
          fabricImages,
          garmentType,
          fabricDetails,
          question: customQuestion || undefined,
        },
      });

      if (error) throw error;

      if (!data.success) {
        throw new Error(data.error || 'Failed to get AI recommendation');
      }

      setAiRecommendation(data.recommendation);

    } catch (error: any) {
      console.error('AI recommendation error:', error);
      toast({
        title: 'AI Request Failed',
        description: error.message || 'Failed to get AI recommendations',
        variant: 'destructive',
      });
    } finally {
      setLoadingRecommendation(false);
    }
  };

  const generateVisualization = async () => {
    if (selectedFabrics.length === 0 || !garmentType) {
      toast({
        title: 'Missing Information',
        description: 'Please select fabrics and specify garment type',
        variant: 'destructive',
      });
      return;
    }

    setGeneratingImage(true);
    try {
      const fabricImages = selectedFabrics
        .filter(f => f.image_url)
        .map(f => f.image_url);

      const { data, error } = await supabase.functions.invoke('generate-garment-visualization', {
        body: {
          fabricImages,
          garmentType,
        },
      });

      if (error) throw error;

      if (!data.success) {
        throw new Error(data.error || 'Failed to generate visualization');
      }

      setGeneratedImage(data.imageUrl);

      // Save to database
      if (user) {
        await supabase.from('ai_garment_visualizations').insert([{
          user_id: user.id,
          garment_type: garmentType,
          fabric_ids: selectedFabrics.map(f => f.id),
          prompt: `${garmentType} from merged fabrics`,
          generated_image_url: data.imageUrl,
        }]);
      }

      toast({
        title: 'Visualization Generated!',
        description: 'AI has created a visualization of your merged garment.',
      });

    } catch (error: any) {
      console.error('Visualization error:', error);
      toast({
        title: 'Generation Failed',
        description: error.message || 'Failed to generate garment visualization',
        variant: 'destructive',
      });
    } finally {
      setGeneratingImage(false);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <Scan className="w-8 h-8 text-primary animate-pulse" />
        <div>
          <h1 className="text-3xl font-bold gradient-text">AI Fabric Scanner</h1>
          <p className="text-muted-foreground">Upload fabric images for AI analysis and garment visualization</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Upload & Analyze Section */}
        <Card className="glass-card rounded-modern elevation-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="w-5 h-5" />
              Step 1: Upload & Analyze Fabric
            </CardTitle>
            <CardDescription>
              Take a photo or upload an image of your waste fabric piece
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
              {previewUrl ? (
                <div className="space-y-4">
                  <img
                    src={previewUrl}
                    alt="Fabric preview"
                    className="max-h-64 mx-auto rounded-lg shadow-lg"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedFile(null);
                      setPreviewUrl(null);
                      setAnalysisResult(null);
                    }}
                  >
                    Change Image
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <Upload className="w-12 h-12 mx-auto text-muted-foreground" />
                  <div>
                    <Label htmlFor="fabric-image" className="cursor-pointer">
                      <div className="text-sm text-muted-foreground">
                        Click to upload or drag and drop
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        PNG, JPG up to 10MB
                      </div>
                    </Label>
                    <Input
                      id="fabric-image"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileSelect}
                    />
                  </div>
                </div>
              )}
            </div>

            {selectedFile && !analysisResult && (
              <Button
                onClick={analyzeImage}
                disabled={analyzing}
                className="w-full"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Analyze with AI
                  </>
                )}
              </Button>
            )}

            {analysisResult && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-success">
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="font-medium">Analysis Complete!</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <p className="text-xs text-muted-foreground">Type</p>
                    <p className="font-medium capitalize">{analysisResult.fabric_type}</p>
                  </div>
                  <div className="p-3 bg-secondary/10 rounded-lg">
                    <p className="text-xs text-muted-foreground">Color</p>
                    <p className="font-medium capitalize">{analysisResult.color}</p>
                  </div>
                  <div className="p-3 bg-accent/10 rounded-lg">
                    <p className="text-xs text-muted-foreground">Size</p>
                    <p className="font-medium text-sm">
                      {analysisResult.estimated_length_cm}cm × {analysisResult.estimated_width_cm}cm
                    </p>
                  </div>
                  <div className="p-3 bg-success/10 rounded-lg">
                    <p className="text-xs text-muted-foreground">Shape</p>
                    <p className="font-medium capitalize">{analysisResult.shape}</p>
                  </div>
                </div>

                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-xs text-muted-foreground mb-1">AI Confidence</p>
                  <Progress value={analysisResult.confidence * 100} className="h-2" />
                  <p className="text-xs text-right mt-1">{(analysisResult.confidence * 100).toFixed(0)}%</p>
                </div>

                {analysisResult.recommendations && (
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">Recommendations</p>
                    <p className="text-sm">{analysisResult.recommendations}</p>
                  </div>
                )}

                <Button
                  onClick={addToInventory}
                  disabled={addingToInventory}
                  className="w-full"
                  variant="default"
                >
                  {addingToInventory ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Add to Inventory
                    </>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Recommendations Section */}
        <Card className="glass-card rounded-modern elevation-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              Step 2: Ask AI for Recommendations
            </CardTitle>
            <CardDescription>
              Get AI suggestions on how to merge fabrics into garments
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Garment Type</Label>
              <Select value={garmentType} onValueChange={setGarmentType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select garment type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="chudi">Chudi</SelectItem>
                  <SelectItem value="kurti">Kurti</SelectItem>
                  <SelectItem value="blouse">Blouse</SelectItem>
                  <SelectItem value="dress">Dress</SelectItem>
                  <SelectItem value="skirt">Skirt</SelectItem>
                  <SelectItem value="dupatta">Dupatta</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Custom Question (Optional)</Label>
              <Textarea
                placeholder="e.g., Can I use these fabrics for a wedding chudi?"
                value={customQuestion}
                onChange={(e) => setCustomQuestion(e.target.value)}
                rows={3}
              />
            </div>

            <div className="flex gap-2">
              <Button
                onClick={askAI}
                disabled={loadingRecommendation || !garmentType}
                className="flex-1"
              >
                {loadingRecommendation ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Asking AI...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Ask AI
                  </>
                )}
              </Button>

              <Button
                onClick={generateVisualization}
                disabled={generatingImage || !garmentType}
                variant="secondary"
              >
                {generatingImage ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <ImageIcon className="w-4 h-4 mr-2" />
                    Generate Image
                  </>
                )}
              </Button>
            </div>

            {aiRecommendation && (
              <div className="p-4 bg-muted rounded-lg space-y-2 max-h-96 overflow-y-auto">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <span className="font-medium">AI Recommendation</span>
                </div>
                <div className="text-sm whitespace-pre-wrap">{aiRecommendation}</div>
              </div>
            )}

            {generatedImage && (
              <div className="space-y-2">
                <Label>Generated Garment Visualization</Label>
                <img
                  src={generatedImage}
                  alt="Generated garment"
                  className="w-full rounded-lg shadow-lg"
                />
                <p className="text-xs text-muted-foreground text-center">
                  AI-generated visualization of your merged {garmentType}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Info Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="glass-card">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Camera className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-medium mb-1">Smart Analysis</h3>
                <p className="text-sm text-muted-foreground">
                  AI detects fabric type, color, size, and shape automatically
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-secondary/10 rounded-lg">
                <Sparkles className="w-5 h-5 text-secondary" />
              </div>
              <div>
                <h3 className="font-medium mb-1">Expert Recommendations</h3>
                <p className="text-sm text-muted-foreground">
                  Get detailed instructions on merging fabrics into garments
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-accent/10 rounded-lg">
                <ImageIcon className="w-5 h-5 text-accent" />
              </div>
              <div>
                <h3 className="font-medium mb-1">Visual Preview</h3>
                <p className="text-sm text-muted-foreground">
                  See how your merged fabrics will look as a finished garment
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
