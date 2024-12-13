"use server"

import prisma from '../prisma';
import { revalidatePath } from 'next/cache';
import { handleError } from '../utils';
export async function addImage({ image, userId, path }: AddImageParams) {
  try {
    // Validate input
    if (!userId || !image.title || !image.publicId || !image.secureURL) {
      
      throw new Error('Missing required fields: userId, title, publicId, or secureURL');
    }

    // Ensure the user exists
    const author = await prisma.user.findUnique({ where: {id: userId } });
    
    if (!author) {
      throw new Error('User not found');
    }

    //Create the new image and associate it with the user
    const newImage = await prisma.image.create({
      data: {
        title: image.title,
        publicId: image.publicId,
        transformationType: image.transformationType || '',
        width: image.width || 0,
        height: image.height || 0,
        config: image.config || {},
        secureURL: image.secureURL,
        transformationURL: image.transformationURL,
        aspectRatio: image.aspectRatio || '',
        prompt: image.prompt || '',
        color: image.color || '',
        author: {
          connect: { id: userId }, // Correctly linking the relation
        },
      },
    });

    // Revalidate the path
    if (path) {
      try {
        revalidatePath(path);
      } catch (revalidationError) {
        console.warn('Path revalidation failed:', revalidationError);
      }
    }

    // Return the newly created image
    // 
    return newImage
  } catch (error) {
    handleError(error);
  }
}

  
export async function updateImage({ image, userId, path }:UpdateImageParams) {
    try {
      const imageToUpdate = await prisma.image.findUnique({
        where: { id: image._id },
        include: { author: true },
      });
  
      if (!imageToUpdate || imageToUpdate.authorId !== userId) {
        throw new Error('Unauthorized or image not found');
      }
  
      const updatedImage = await prisma.image.update({
        where: { id: image._id },
        data: image,
      });
  
      revalidatePath(path);
  
      return JSON.parse(JSON.stringify(updatedImage));
    } catch (error) {
      handleError(error);
    }
  }
  

  import { redirect } from 'next/navigation';

export async function deleteImage(imageId: string) {
  try {
    await prisma.image.delete({ where: { id: imageId } });
  } catch (error) {
    handleError(error);
  } finally {
    redirect('/');
  }
}


export async function getImageById(imageId: string) {
    try {
      const image = await prisma.image.findUnique({
        where: { id: imageId },
        include: {
          author: {
            select: { id: true, firstName: true, lastName: true, clerkId: true },
          },
        },
      });
  
      if (!image) throw new Error('Image not found');
  
      return JSON.parse(JSON.stringify(image));
    } catch (error) {
      handleError(error);
    }
  }
  


  import { v2 as cloudinary } from 'cloudinary';
import { AddImageParams, UpdateImageParams } from '@/types/index.d';
import { auth } from '@clerk/nextjs/server';
export async function getAllImages({
  limit = 9,
  page = 1,
  searchQuery = '',
}: {
  limit?: number;
  page: number;
  searchQuery?: string;
}) {
  try {
    cloudinary.config({
      cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });

    let expression = 'folder=imaginifiy';

    if (searchQuery) {
      expression += ` AND ${searchQuery}`;
    }

    const { resources } = await cloudinary.search
      .expression(expression)
      .execute();

    const resourceIds = resources.map((resource: any) => resource.public_id);
    
    const skipAmount = (Number(page) - 1) * limit;

    const images = await prisma.image.findMany({
      where: searchQuery
        ? {
            publicId: { in: resourceIds },
          }
        : undefined,
      include: {
        author: {
          select: { id: true, firstName: true, lastName: true, clerkId: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
      skip: skipAmount,
      take: limit,
    });

    const totalImages = await prisma.image.count({
      where: searchQuery
        ? {
            publicId: { in: resourceIds },
          }
        : undefined,
    });

    const savedImages = await prisma.image.count();

    return {
      data: JSON.parse(JSON.stringify(images)),
      totalPage: Math.ceil(totalImages / limit),
      savedImages,
    };
  } catch (error) {
    handleError(error);
  }
}



export async function getUserImages({
    limit = 9,
    page = 1,
    userId,
  }: {
    limit?: number;
    page: number;
    userId: string;
  }) {
    try {
      const skipAmount = (Number(page) - 1) * limit;
  
      const images = await prisma.image.findMany({
        where: { authorId: userId },
        include: {
          author: {
            select: { id: true, firstName: true, lastName: true, clerkId: true },
          },
        },
        orderBy: { updatedAt: 'desc' },
        skip: skipAmount,
        take: limit,
      });
  
      const totalImages = await prisma.image.count({ where: { authorId: userId } });
  
      return {
        data: JSON.parse(JSON.stringify(images)),
        totalPages: Math.ceil(totalImages / limit),
      };
    } catch (error) {
      handleError(error);
    }
  }
  


// export async function getAllImages({
//   limit = 9,
//   page = 1,
//   searchQuery = '',
// }: {
//   limit?: number;
//   page: number;
//   searchQuery?: string;
// }) {
//   try {
//     const skipAmount = (Number(page) - 1) * limit;

//     let query: any = {
//       skip: skipAmount,
//       take: limit,
//       orderBy: {
//         updatedAt: 'desc',
//       },
//     };

//     if (searchQuery) {
//       query.where = {
//         publicId: {
//           contains: searchQuery, // For searchQuery matching publicId
//         },
//       };
//     }

//     const images = await prisma.image.findMany(query);

//     const totalImages = await prisma.image.count({
//       where: query.where,
//     });

//     const savedImages = await prisma.image.count();

//     return {
//       data: images,
//       totalPage: Math.ceil(totalImages / limit),
//       savedImages,
//     };
//   } catch (error) {
//     handleError(error);
//   }
// }


// export async function getUserImages({
//   limit = 9,
//   page = 1,
//   userId,
// }: {
//   limit?: number;
//   page: number;
//   userId: string;
// }) {
//   try {
//     const skipAmount = (Number(page) - 1) * limit;

//     const images = await prisma.image.findMany({
//       where: { authorId: userId },
//       skip: skipAmount,
//       take: limit,
//       orderBy: {
//         updatedAt: 'desc',
//       },
//     });

//     const totalImages = await prisma.image.count({
//       where: { authorId: userId },
//     });

//     return {
//       data: images,
//       totalPages: Math.ceil(totalImages / limit),
//     };
//   } catch (error) {
//     handleError(error);
//   }
// }
