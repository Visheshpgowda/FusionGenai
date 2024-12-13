/* eslint-disable camelcase */
import { clerkClient } from "@clerk/nextjs/server";
import { WebhookEvent } from "@clerk/nextjs/server";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { Webhook } from "svix";

import { createUser, deleteUser, updateUser } from "@/lib/actions/user.actions";

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    console.error("WEBHOOK_SECRET is not set in environment variables.");
    throw new Error(
      "Please add WEBHOOK_SECRET from Clerk Dashboard to .env or .env.local"
    );
  }

  // Get the headers
  const headerPayload = await headers();
  const svix_id = headerPayload.get("svix-id");
  const svix_timestamp = headerPayload.get("svix-timestamp");
  const svix_signature = headerPayload.get("svix-signature");

  // Debugging headers
  console.log("Received Headers:", {
    "svix-id": svix_id,
    "svix-timestamp": svix_timestamp,
    "svix-signature": svix_signature,
  });

  if (!svix_id || !svix_timestamp || !svix_signature) {
    console.error("Missing svix headers in the request.");
    return new Response("Error occurred -- no svix headers", { status: 400 });
  }

  // Get the body
  let payload;
  try {
    payload = await req.json();
  } catch (err) {
    console.error("Error parsing JSON body:", err);
    return new Response("Invalid JSON body", { status: 400 });
  }

  const body = JSON.stringify(payload);

  // Debugging body
  console.log("Request Body:", body);

  // Create a new Svix instance with your secret
  const wh = new Webhook(WEBHOOK_SECRET);

  let evt: WebhookEvent;

  // Verify the payload with the headers
  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    console.error("Error verifying webhook:", err);
    return new Response("Error occurred", { status: 400 });
  }

  // Debugging verified event
  console.log("Verified Webhook Event:", evt);

  const { id } = evt.data;
  const eventType = evt.type;

  // CREATE
  if (eventType === "user.created") {
    console.log("Processing 'user.created' event:", evt.data);

    const { id, email_addresses, image_url, first_name, last_name, username } =
      evt.data;

    const user = {
      clerkId: id,
      email: email_addresses[0].email_address,
      username: username!,
      firstName: first_name ?? "",
      lastName: last_name ?? "",
      photo: image_url,
    };

    try {
      const newUser = await createUser(user);

      console.log("Created User:", newUser);

      // Set public metadata
      if (newUser) {
        const client = await clerkClient();
        await client.users.updateUserMetadata(id, {
          publicMetadata: { userId: newUser.id },
        });
      }

      return NextResponse.json({ message: "OK", user: newUser });
    } catch (err) {
      console.error("Error creating user:", err);
      return new Response("Error creating user", { status: 500 });
    }
  }

  // UPDATE
  if (eventType === "user.updated") {
    console.log("Processing 'user.updated' event:", evt.data);

    const { id, image_url, first_name, last_name, username } = evt.data;

    const user = {
      firstName: first_name ?? "",
      lastName: last_name ?? "",
      username: username!,
      photo: image_url,
    };

    try {
      const updatedUser = await updateUser(id, user);

      console.log("Updated User:", updatedUser);

      return NextResponse.json({ message: "OK", user: updatedUser });
    } catch (err) {
      console.error("Error updating user:", err);
      return new Response("Error updating user", { status: 500 });
    }
  }

  // DELETE
  if (eventType === "user.deleted") {
    console.log("Processing 'user.deleted' event:", evt.data);

    const { id } = evt.data;

    try {
      const deletedUser = await deleteUser(id!);

      console.log("Deleted User:", deletedUser);

      return NextResponse.json({ message: "OK", user: deletedUser });
    } catch (err) {
      console.error("Error deleting user:", err);
      return new Response("Error deleting user", { status: 500 });
    }
  }

  // Unhandled event type
  console.log(`Unhandled Webhook Event: ${eventType}`);
  console.log("Webhook body:", body);

  return new Response("Unhandled event type", { status: 200 });
}
