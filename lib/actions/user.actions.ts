"use server";

import { revalidatePath } from "next/cache";
 // Adjust the path to where your Prisma Client is initialized
import { handleError } from "../utils";
import { PrismaClient } from '@prisma/client';
import { CreateUserParams, UpdateUserParams} from "../../types/index.d"
// CREATE
const prisma=new PrismaClient()
export async function createUser(user: CreateUserParams) {
  try {
    const newUser = await prisma.user.create({
      data: user,
    });
    console.log(newUser)
    return newUser; // No need to parse; Prisma returns a plain object
  } catch (error) {
    handleError(error);
  }
}

// READ
export async function getUserById(userId: string) {
  try {
    const user = await prisma.user.findUnique({
      where: {
        clerkId: userId,
      },
    });

    if (!user) throw new Error("User not found");

    return user; // No need to parse; Prisma returns a plain object
  } catch (error) {
    handleError(error);
  }
}

// UPDATE
export async function updateUser(clerkId: string, user: UpdateUserParams) {
  try {
    const updatedUser = await prisma.user.update({
      where: {
        clerkId,
      },
      data: user,
    });

    return updatedUser; // No need to parse; Prisma returns a plain object
  } catch (error) {
    handleError(error);
  }
}

// DELETE
export async function deleteUser(clerkId: string) {
  try {
    const userToDelete = await prisma.user.findUnique({
      where: {
        clerkId,
      },
    });

    if (!userToDelete) {
      throw new Error("User not found");
    }

    // Delete user
    const deletedUser = await prisma.user.delete({
      where: {
        clerkId,
      },
    });

    revalidatePath("/");

    return deletedUser; // No need to parse; Prisma returns a plain object
  } catch (error) {
    handleError(error);
  }
}

// // // USE CREDITS
// export async function updateCredits(userId: string, creditFee: number) {
//   try {
//     const updatedUserCredits = await prisma.user.update({
//       where: {
//         id: userId, // Assuming you want to update by user ID
//       },
//       data: {
//         creditBalance: {
//           increment: creditFee, // Increment the credit balance
//         },
//       },
//     });

//     return updatedUserCredits; // No need to parse; Prisma returns a plain object
//   } catch (error) {
//     handleError(error);
//   }
// }
