export interface Video {
    id: string
    title: string
    description: string
    publicId: string
    originalSize: number
    compressedSize: number
    duration: number
    createdAt: Date
    updatedAt: Date
}
export interface CreateUserParams{
    clerkId: string;
    email: string;
    username: string;
    firstName: string;
    lastName: string;
    photo: string;
  };
  
export interface  UpdateUserParams{
    firstName: string;
    lastName: string;
    username: string;
    photo: string;
  };

export interface Image{
    
        id: string;                    // MongoDB ObjectId represented as a string
        title: string;
        transformationType: string;
        publicId: string;
        secureUrl: string;
        width?: number;
        height?: number;
        config?: Object;    // JSON field representing an arbitrary object
        transformationUrl?: string;
        aspectRatio?: string;
        color?: string;
        prompt?: string;
        authorId: {
            id: string;
            firstname: string;
            lastname: string;
        };              
        createdAt: Date;
        updatedAt:Date;                // Date when the image was created
      
      
}


interface User {
    id: string;
    clerkId: string;
    email: string;
    username: string;
    photo: string;
    firstName?: string;  // Optional
    lastName?: string;   // Optional
    planId: string;
    creditBalance: string;
    createdAt: Date;
    updatedAt: Date;
  }
  