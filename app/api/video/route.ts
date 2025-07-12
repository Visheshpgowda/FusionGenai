import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import Replicate from "replicate";

const replicate = new Replicate({
  
  auth:process.env.REPLICATE_API_TOKEN
});



export async function POST(req: Request) {
    try {
      const { userId, redirectToSignIn } = await auth()

  if (!userId) return redirectToSignIn()
      const body = await req.json();
      const { prompt } = body;
  
      if (!userId) {
        return new NextResponse("Unauthorized", { status: 401 });
      }
  
      
  
      if (!prompt) {
        return new NextResponse("Messages are required", { status: 400 });
      }
  
      const response = await replicate.run("wavespeedai/wan-2.1-t2v-480p", {
    input: { prompt },
  });
  
      
      
  
      return NextResponse.json(response);
    } catch (error) {
      console.log('[VIDEO_ERROR]', error);
      return new NextResponse("Internal Error: " , { status: 500 });
    }
  };
  