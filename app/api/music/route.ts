// import { auth } from "@clerk/nextjs/server";
// import { NextResponse } from "next/server";
// import Replicate from "replicate";

// const replicate = new Replicate({
  
//   auth:process.env.REPLICATE_API_TOKEN
// });



// export async function POST(req: Request) {
//     try {
//       const { userId, redirectToSignIn } = await auth()

//   if (!userId) return redirectToSignIn()
//       const body = await req.json();
//       const { prompt } = body;
  
//       if (!userId) {
//         return new NextResponse("Unauthorized", { status: 401 });
//       }
  
      
  
//       if (!prompt) {
//         return new NextResponse("Messages are required", { status: 400 });
//       }
  
//       const response = await replicate.run(
//         "riffusion/riffusion:8cf61ea6c56afd61d8f5b9ffd14d7c216c0a93844ce2d82ac1c9ecc9c7f24e05",
//         {
//           input: {
//             prompt_a: prompt
//           }
//         }
//       );
  
      
      
  
//       return NextResponse.json(response);
//     } catch (error) {
//       console.log('[MUSIC_ERROR]', error);
//       return new NextResponse("Internal Error: " , { status: 500 });
//     }
//   };

// app/api/music/route.ts

import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import FormData from "form-data";
import axios from "axios";

export async function POST(req: Request) {
  try {
    const { userId, redirectToSignIn } = await auth();
    if (!userId) return redirectToSignIn();

    const body = await req.json();
    const { prompt } = body;

    if (!prompt || typeof prompt !== "string") {
      return new NextResponse("Prompt is required", { status: 400 });
    }

    const form = new FormData();
    form.append("prompt", prompt);
    form.append("duration", "");       // Optional: set a value like "90000" if needed
    form.append("test", "");           // Optional
    form.append("structure_id", "");   // Optional

    const response = await axios.post(
      "https://soundtracks.loudly.com/api/ai/prompt/songs",
      form,
      {
        headers: {
          ...form.getHeaders(),
          "API-KEY": process.env.LOUDLY_API_KEY || "",
          Accept: "application/json",
        },
      }
    );

    const data = response.data;

    if (!data || !data.music_file_path) {
      console.error("Loudly API Error:", data);
      return new NextResponse("Music file not generated", { status: 500 });
    }

    return NextResponse.json({ audio: data.music_file_path });

  } catch (error: any) {
    console.error("[LOUDLY_MUSIC_ERROR]", error?.response?.data || error.message);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
