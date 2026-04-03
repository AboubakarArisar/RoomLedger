import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";
import { findRoomForMember } from "@/lib/rooms";
import User from "@/models/user";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: {
    roomId: string;
  };
};

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const authUser = await getAuthUserFromRequest(request);

    if (!authUser) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    await connectToDatabase();

    const room = await findRoomForMember(params.roomId, authUser.userId);

    if (!room) {
      return NextResponse.json({ message: "Room not found or access denied." }, { status: 403 });
    }

    const users = await User.find({ _id: { $in: room.members } }).select("name email");

    return NextResponse.json({
      room: {
        id: room._id.toString(),
        name: room.name,
        inviteCode: room.inviteCode,
        createdBy: room.createdBy.toString(),
        members: room.members.map((memberId) => {
          const id = memberId.toString();
          const user = users.find((candidate) => candidate._id.toString() === id);

          return {
            id,
            name: user?.name ?? "Unknown User",
            email: user?.email ?? ""
          };
        }),
        createdAt: room.createdAt,
        updatedAt: room.updatedAt
      }
    });
  } catch (error) {
    console.error("Get room detail error:", error);
    return NextResponse.json({ message: "Failed to fetch room." }, { status: 500 });
  }
}
