import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";
import { serializeRoom } from "@/lib/rooms";
import Room from "@/models/room";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUserFromRequest(request);

    if (!authUser) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    await connectToDatabase();

    const rooms = await Room.find({ members: authUser.userId }).sort({ createdAt: -1 });

    return NextResponse.json({
      rooms: rooms.map((room) => serializeRoom(room))
    });
  } catch (error) {
    console.error("Get my rooms error:", error);
    return NextResponse.json({ message: "Failed to fetch rooms." }, { status: 500 });
  }
}
