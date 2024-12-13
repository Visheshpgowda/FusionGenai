"use server";

import { revalidatePath } from "next/cache";
import { PrismaClient } from '@prisma/client';
import { handleError } from "../utils";
import { CreateUserParams, UpdateUserParams } from "../../types/index.d";

// Singleton Prisma Client Instance
const prisma = new PrismaClient();


// CREATE
export async function createUser(user: CreateUserParams) {
  try {
    console.log("API endpoint reached for createUser");

    const newUser = await prisma.user.create({
      data: user,
    });
    console.log(newUser);
    return newUser;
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

    return user;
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

    return updatedUser;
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

    if (!userToDelete) throw new Error("User not found");

    const deletedUser = await prisma.user.delete({
      where: {
        clerkId,
      },
    });

    revalidatePath("/");

    return deletedUser;
  } catch (error) {
    handleError(error);
  }
}

// // UPDATE CREDITS
export async function updateCredits(userId: string, creditFee: number) {
  try {
    const updatedUserCredits = await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        creditBalance: {
          increment: creditFee,
        },
      },
    });
    if(!updatedUserCredits){
      throw new Error('User not found')
    }

    return updatedUserCredits;
  } catch (error) {
    handleError(error);
  }
}
