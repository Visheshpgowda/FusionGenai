import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";



export async function POST(req: Request) {
  try {
    
    const text="Text Pattren";
    return new Response(JSON.stringify({text}), { status: 200 });
  } catch (error) {
    console.error('[TEXT_ERROR]', error);
    return new Response("Internal Server Error", { status: 500 });
  }
}


