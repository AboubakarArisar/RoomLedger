import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";
import { serializeRoom } from "@/lib/rooms";
import Room from "@/models/room";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUserFromRequest(request);

    if (!authUser) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    const body = await request.json();
    const inviteCode = body.inviteCode?.trim().toUpperCase();

    if (!inviteCode) {
      return NextResponse.json({ message: "Invite code is required." }, { status: 400 });
    }

    await connectToDatabase();

    const room = await Room.findOneAndUpdate(
      { inviteCode },
      { $addToSet: { members: authUser.userId } },
      { new: true }
    );

    if (!room) {
      return NextResponse.json({ message: "Room not found." }, { status: 404 });
    }

    return NextResponse.json({
      message: "Joined room successfully.",
      room: serializeRoom(room)
    });
  } catch (error) {
    console.error("Join room error:", error);
    return NextResponse.json({ message: "Failed to join room." }, { status: 500 });
  }
}
