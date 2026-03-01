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
    const { imageBase64, mimeType } = await req.json();

    if (!imageBase64) {
      throw new Error('Image data is required');
    }

    // Get API key from environment
    const apiKey = Deno.env.get('INTEGRATIONS_API_KEY');
    if (!apiKey) {
      throw new Error('API key not configured');
    }

    // Prepare request to Gemini API
    const geminiUrl = 'https://app-8ihngdollx4x-api-VaOwP8E7dJqa.gateway.appmedo.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse';
    
    const prompt = `Analyze this fabric piece image and provide detailed information in JSON format:
{
  "fabric_type": "cotton/silk/synthetic/wool/linen/polyester/rayon/denim/chiffon/velvet",
  "color": "primary color name",
  "pattern": "solid/striped/floral/geometric/printed/embroidered/plain",
  "estimated_length_cm": number (estimate length in centimeters),
  "estimated_width_cm": number (estimate width in centimeters),
  "shape": "rectangular/square/irregular/triangular",
  "condition": "excellent/good/fair/worn",
  "usability": "high/medium/low",
  "recommendations": "brief text about what this fabric is suitable for",
  "confidence": number between 0 and 1
}

Please analyze the fabric carefully and provide accurate measurements and characteristics.`;

    const requestBody = {
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: mimeType || 'image/jpeg',
                data: imageBase64
              }
            }
          ]
        }
      ]
    };

    // Call Gemini API
    const response = await fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Gateway-Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API error:', errorText);
      throw new Error(`Gemini API error: ${response.status} - ${errorText}`);
    }

    // Parse SSE response
    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    let fullText = '';

    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const jsonData = JSON.parse(line.slice(6));
              if (jsonData.candidates && jsonData.candidates[0]?.content?.parts) {
                for (const part of jsonData.candidates[0].content.parts) {
                  if (part.text) {
                    fullText += part.text;
                  }
                }
              }
            } catch (e) {
              // Skip invalid JSON lines
            }
          }
        }
      }
    }

    // Extract JSON from response
    let analysisData;
    try {
      // Try to find JSON in the response
      const jsonMatch = fullText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysisData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (e) {
      console.error('Failed to parse AI response:', fullText);
      throw new Error('Failed to parse AI analysis result');
    }

    return new Response(
      JSON.stringify({
        success: true,
        analysis: analysisData,
        rawResponse: fullText
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error in analyze-fabric function:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'An error occurred during fabric analysis'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
