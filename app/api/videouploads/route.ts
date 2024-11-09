import { v2 as cloudinary } from 'cloudinary';
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

cloudinary.config({ 
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, 
    api_key: process.env.CLOUDINARY_API_KEY, 
    api_secret: process.env.CLOUDINARY_API_SECRET 
});

interface CloudinaryUploadResult {
    public_id: string;
    bytes: number;
    duration?: number;
    [key: string]: any;
}

interface VideoUploadData {
    title: string;
    description: string;
    originalSize: string;
}

export async function POST(request: NextRequest) {
    try {
        const { userId, redirectToSignIn } = await auth()

  if (!userId) return redirectToSignIn()
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        
        const requiredEnvVars = [
            process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
            process.env.CLOUDINARY_API_KEY,
            process.env.CLOUDINARY_API_SECRET,
        ];
        
        if (requiredEnvVars.includes(undefined)) {
            return NextResponse.json({ error: "Cloudinary configuration is missing" }, { status: 500 });
        }

        const formData = await request.formData();
        const file = formData.get("file") as File | null;
        const title = formData.get("title") as string;
        const description = formData.get("description") as string;
        const originalSize = formData.get("originalSize") as string;

        if (!file) {
            return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
        }
        if (!title || !description || !originalSize) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const result = await new Promise<CloudinaryUploadResult>((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    resource_type: "video",
                    folder: "video-uploads",
                    transformation: [
                        {
                            quality: "auto",
                            fetch_format: "mp4"
                        }
                    ]
                },
                (error, result) => {
                    if (error) reject(error);
                    else resolve(result as CloudinaryUploadResult);
                }
            );
            uploadStream.end(buffer);
        });

        const video = await prisma.video.create({
            data: {
                title,
                description,
                publicId: result.public_id,
                originalSize,
                compressedSize: String(result.bytes),
                duration: result.duration || 0,
            }
        });

        return NextResponse.json(video);
    } catch (error) {
        console.log("Upload video failed", error);
        return NextResponse.json({ error: "Error uploading file" }, { status: 500 });
    } finally {
        await prisma.$disconnect();
    }
}
