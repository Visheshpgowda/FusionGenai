// import { auth } from "@clerk/nextjs/server";
// import { NextResponse } from "next/server";
// import { GoogleGenerativeAI } from "@google/generative-ai";
// import axios from "axios";


// export async function POST(req: Request) {
//   try {
//     // [Auth code...] (uncomment when ready)
//      // TEMP: Disable auth for Postman testing
//     // const { userId, redirectToSignIn } = auth();
//     // if (!userId) return redirectToSignIn();

//     if (!process.env.GEMINI_API_KEY) {
//       return new NextResponse("Gemini API key not configured.", { status: 500 });
//     }

//     const json2videoKey = process.env.JSON2VIDEO_API_KEY?.trim();
//     if (!json2videoKey) {
//       return new NextResponse("JSON2Video API key not configured.", { status: 500 });
//     }

//     const body = await req.json();
//     const { prompt } = body;

//     if (!prompt || typeof prompt !== 'string') {
//       return new NextResponse("Prompt is required.", { status: 400 });
//     }

//     // Generate Template JSON with Gemini
//     const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
//     const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

//     const systemPrompt = `You are a video template generator. 
// Create a JSON2Video-compatible template based on this prompt: "${prompt}".
// Use one scene with a centered text element that reflects the theme.
// Only return valid JSON. No markdown or explanation.`;

//     const result = await model.generateContent(systemPrompt);
//     const response = result.response;
//     let jsonString = response.text().trim();

//     // Clean Gemini response
//     if (jsonString.startsWith("```")) {
//       jsonString = jsonString
//         .replace(/^```json/, "")
//         .replace(/^```/, "")
//         .replace(/```$/, "")
//         .trim();
//     }

//     let templateJSON;
//     try {
//       templateJSON = JSON.parse(jsonString);
//     } catch (err) {
//       console.error("Failed to parse Gemini JSON:", jsonString);
//       return new NextResponse("Gemini returned invalid JSON.", { status: 502 });
//     }

//     // Render with JSON2Video
//     const renderResponse = await axios.post(
//       "https://api.json2video.com/v1/videos",
//       { template: templateJSON },
//       {
//         headers: {
//           Authorization: `Bearer ${json2videoKey}`, // Use trimmed key
//           "Content-Type": "application/json",
//         },
//       }
//     );

//     const renderData = renderResponse.data;
//     if (!renderData.video_url) {
//       console.error("JSON2Video error:", renderData);
//       return new NextResponse("Video rendering failed.", { status: 500 });
//     }

//     return NextResponse.json({ videoUrl: renderData.video_url });

//   } catch (error: any) {
//     // Enhanced error logging
//     if (axios.isAxiosError(error)) {
//       console.error("JSON2Video API error:", error.response?.data || error.message);
//     } else {
//       console.error("[GEN_VIDEO_ERROR]", error.message);
//     }
//     return new NextResponse("Internal Server Error", { status: 500 });
//   }
// }
// app/api/gemini/route.ts
// app/api/gemini/route.ts
// app/api/gemini/route.ts
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

interface GeminiMessage {
  role: "user" | "model" | "system";
  content: string;
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: Request) {
  try {
    const { messages }: { messages: GeminiMessage[] } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: "messages[] is required" }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Manually prepend the system message
    const contents = [
  {
    role: "user",
    parts: [{
      text: `Create a structured video script on the given prompt. Return ONLY a valid JSON array with exactly 1 object, each containing:
- "imagePrompt": a descriptive image generation prompt
- "contentText": short overlay text (max 15 words)

The response must be:
- Valid JSON
- No markdown formatting
- No explanation
- No triple quotes or backticks
- No extra text before or after

Format example:
[
  { "imagePrompt": "Modern AI-powered farm", "contentText": "AI robots planting seeds precisely" },
  ...
]

Now, based on the prompt:`
    }],
  },
  ...messages.map((msg) => ({
    role: msg.role,
    parts: [{ text: msg.content }],
  })),
];

    
    const result = await model.generateContent({
      contents,
    });

    const response = await result.response;
    const script = response.text();

    return NextResponse.json({ script });
  } catch (error: any) {
    console.error("Gemini error:", error);
    return NextResponse.json({ error: "Gemini API failed", details: error.message }, { status: 500 });
  }
}
