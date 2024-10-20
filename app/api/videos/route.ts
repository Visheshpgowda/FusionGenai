import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

// Initialize Prisma Client
const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
    try {
        // Fetch videos from the MongoDB database
        const videos = await prisma.video.findMany({
            orderBy: { createdAt: "desc" }, // Order by creation date in descending order
        });

        // Return the fetched videos as a JSON response
        return NextResponse.json(videos);
    } catch (error) {
        console.error("Error fetching videos:", error); // Log the error for debugging
        return NextResponse.json({ error: "Error fetching videos" }, { status: 500 });
    } finally {
        await prisma.$disconnect(); // Ensure the Prisma Client is disconnected after the operation
    }
}
