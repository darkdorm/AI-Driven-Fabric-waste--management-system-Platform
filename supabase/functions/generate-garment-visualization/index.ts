import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { fabricImages, garmentType, customPrompt } = await req.json();

    if (!fabricImages || fabricImages.length === 0) {
      throw new Error('At least one fabric image is required');
    }

    if (!garmentType) {
      throw new Error('Garment type is required');
    }

    // Get API key from environment
    const apiKey = Deno.env.get('INTEGRATIONS_API_KEY');
    if (!apiKey) {
      throw new Error('API key not configured');
    }

    // Prepare prompt for image generation
    const basePrompt = customPrompt || `A beautiful, professionally made ${garmentType} (Indian traditional dress) created by merging multiple fabric pieces. The garment should look elegant, well-stitched, and ready to wear. Show the complete ${garmentType} with all details visible, professional fashion photography style, studio lighting, white background.`;

    // Prepare subject references from fabric images
    const subjectReferences = fabricImages.slice(0, 1).map((imageUrl: string) => ({
      type: 'character',
      image_file: imageUrl
    }));

    // Call MiniMax Image Generation API
    const minimaxUrl = 'https://app-8ihngdollx4x-api-2Y00VPQvD4dY.gateway.appmedo.com/v1/image_generation';
    
    const requestBody = {
      model: 'image-01',
      prompt: basePrompt,
      subject_reference: subjectReferences,
      aspect_ratio: '3:4',
      n: 1,
      response_format: 'url',
      prompt_optimizer: true
    };

    console.log('Calling MiniMax API with:', JSON.stringify(requestBody, null, 2));

    const response = await fetch(minimaxUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Gateway-Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('MiniMax API error:', errorText);
      throw new Error(`MiniMax API error: ${response.status} - ${errorText}`);
    }

    const result = await response.json();

    // Check if generation was successful
    if (result.base_resp?.status_code !== 0) {
      throw new Error(result.base_resp?.status_msg || 'Image generation failed');
    }

    if (!result.data?.image_urls || result.data.image_urls.length === 0) {
      throw new Error('No images were generated');
    }

    return new Response(
      JSON.stringify({
        success: true,
        imageUrl: result.data.image_urls[0],
        metadata: result.metadata,
        id: result.id
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error in generate-garment-visualization function:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'An error occurred during garment visualization'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
