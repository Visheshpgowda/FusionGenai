import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI();

// const openai = new OpenAI({
//   apiKey: process.env.OPENAI_API_KEY,
// });
// console.log(process.env.OPENAI_API_KEY)
// const instructionMessage: ChatCompletionMessageParam = {
//   role: "system",
//   content: "Answer questions as short and quickly as possible. You must do it under 75 tokens."
// }

export async function POST(req: Request) {
    try {
      const { userId, redirectToSignIn } = await auth()

      if (!userId) return redirectToSignIn()
      const body = await req.json();
      const { prompt, amount = 1, resolution = "512x512"} = body;
  
      
  
      if (!openai.apiKey) {
        return new NextResponse("OpenAI API Key not configured.", { status: 500 });
      }
  
      if (!prompt) {
        return new NextResponse("prompts are required", { status: 400 });
      }
      
      if (!amount) {
        return new NextResponse("prompts are required", { status: 400 });
      }
      
      if (!resolution) {
        return new NextResponse("prompts are required", { status: 400 });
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
  
      // const response = await openai.images.generate({
      //   prompt,
      //   n:parseInt(amount,10),

      //   size:resolution
      // });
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
      

  
      
    } catch (error) {
      console.log('[IMAGE_ERROR]', error);
      return new NextResponse("Internal Error: " , { status: 500 });
    }
  };
  