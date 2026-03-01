import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { fabricImages, garmentType, fabricDetails, question } = await req.json();

    if (!fabricImages || fabricImages.length === 0) {
      throw new Error('At least one fabric image is required');
    }

    // Get API key from environment
    const apiKey = Deno.env.get('INTEGRATIONS_API_KEY');
    if (!apiKey) {
      throw new Error('API key not configured');
    }

    // Prepare detailed prompt
    const fabricDetailsText = fabricDetails ? fabricDetails.map((f: any, i: number) => 
      `Fabric ${i + 1}: ${f.type}, ${f.color}, ${f.length_meters}m x ${f.width_meters}m, Pattern: ${f.pattern}`
    ).join('\n') : '';

    const userQuestion = question || `How can I merge these fabric pieces to make a ${garmentType}?`;

    const prompt = `You are an expert tailor and fashion designer specializing in Indian traditional clothing. 

I have the following fabric pieces:
${fabricDetailsText}

Question: ${userQuestion}

Please provide:
1. **Feasibility**: Can these fabrics be merged to create a ${garmentType}? (Yes/No and why)
2. **Cutting Plan**: How should each fabric piece be cut? (specific measurements and pattern pieces)
3. **Merging Strategy**: Step-by-step instructions on how to merge the pieces
4. **Stitching Instructions**: Detailed sewing instructions with seam allowances
5. **Estimated Waste**: How much fabric will be left over?
6. **Tips**: Any special considerations or tips for this specific combination

Please be specific and practical in your recommendations.`;

    // Prepare request with images
    const parts = [{ text: prompt }];
    
    // Add fabric images (limit to 5 for API constraints)
    for (const imageUrl of fabricImages.slice(0, 5)) {
      parts.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: imageUrl.startsWith('data:') 
            ? imageUrl.split(',')[1] 
            : await fetchImageAsBase64(imageUrl)
        }
      });
    }

    const geminiUrl = 'https://app-8ihngdollx4x-api-VaOwP8E7dJqa.gateway.appmedo.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse';
    
    const requestBody = {
      contents: [
        {
          role: 'user',
          parts: parts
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

    return new Response(
      JSON.stringify({
        success: true,
        recommendation: fullText,
        garmentType: garmentType
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error in ask-ai-fabric-merge function:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'An error occurred while getting AI recommendations'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});

// Helper function to fetch image and convert to base64
async function fetchImageAsBase64(url: string): Promise<string> {
  try {
    const response = await fetch(url);
    const arrayBuffer = await response.arrayBuffer();
    const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
    return base64;
  } catch (error) {
    console.error('Error fetching image:', error);
    throw new Error('Failed to fetch image');
  }
}
