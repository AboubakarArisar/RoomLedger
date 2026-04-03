import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";
import { generateUniqueInviteCode, serializeRoom } from "@/lib/rooms";
import Room from "@/models/room";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUserFromRequest(request);

    if (!authUser) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    const body = await request.json();
    const name = body.name?.trim();

    if (!name) {
      return NextResponse.json({ message: "Room name is required." }, { status: 400 });
    }

    await connectToDatabase();

    const inviteCode = await generateUniqueInviteCode();
    const room = await Room.create({
      name,
      inviteCode,
      createdBy: authUser.userId,
      members: [authUser.userId]
    });

    return NextResponse.json(
      {
        message: "Room created successfully.",
        room: serializeRoom(room)
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create room error:", error);
    return NextResponse.json({ message: "Failed to create room." }, { status: 500 });
  }
}
