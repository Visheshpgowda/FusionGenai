import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const { prompt }: { prompt?: string } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const response = await fetch(
      'https://ai-text-to-image-generator-flux-free-api.p.rapidapi.com/aaaaaaaaaaaaaaaaaiimagegenerator/quick.php',
      {
        method: 'POST',
        headers: {
          'x-rapidapi-key': process.env.RAPID_API_KEY as string,
          'x-rapidapi-host': 'ai-text-to-image-generator-flux-free-api.p.rapidapi.com',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          style_id: 27,
          size: '16-9',
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json({ error: `Failed: ${response.status} - ${errorText}` }, { status: response.status });
    }

    const result = await response.json();
    console.log('Image generation result:', result);
    // API returns a direct URL to the image
    // if (!result?.url) {
    //   return NextResponse.json({ error: 'No image URL returned from API' }, { status: 500 });
    // }

    return NextResponse.json({ imageUrl: result });

  } catch (error: any) {
    console.error('Image generation error:', error);
    return NextResponse.json({ error: 'Unexpected server error' }, { status: 500 });
  }
}
