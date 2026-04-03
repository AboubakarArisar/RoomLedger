import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";
import { findRoomForMember } from "@/lib/rooms";
import { buildRoomSummary } from "@/lib/summary";
import Expense from "@/models/expense";
import FixedCharge from "@/models/fixed-charge";
import User from "@/models/user";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUserFromRequest(request);

    if (!authUser) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    const roomId = request.nextUrl.searchParams.get("roomId")?.trim();
    const month = request.nextUrl.searchParams.get("month")?.trim();

    if (!roomId || !month) {
      return NextResponse.json({ message: "roomId and month are required." }, { status: 400 });
    }

    if (!/^\d{4}-\d{2}$/.test(month)) {
      return NextResponse.json({ message: "month must be in YYYY-MM format." }, { status: 400 });
    }

    await connectToDatabase();

    const room = await findRoomForMember(roomId, authUser.userId);

    if (!room) {
      return NextResponse.json({ message: "Room not found or access denied." }, { status: 403 });
    }

    const [expenses, fixedCharges, users] = await Promise.all([
      Expense.find({ roomId, monthKey: month }).sort({ date: -1, createdAt: -1 }),
      FixedCharge.find({ roomId, monthKey: month }).sort({ createdAt: -1 }),
      User.find({ _id: { $in: room.members } }).select("name email")
    ]);

    const roomMembers = room.members.map((memberId) => {
      const memberIdString = memberId.toString();
      const user = users.find((candidate) => candidate._id.toString() === memberIdString);

      return {
        id: memberIdString,
        name: user?.name ?? "Unknown User",
        email: user?.email ?? ""
      };
    });

    const summary = buildRoomSummary(roomMembers, expenses, fixedCharges);

    return NextResponse.json({
      room: {
        id: room._id.toString(),
        name: room.name
      },
      month,
      totalSpending: summary.totalSpending,
      totalFixedCharges: summary.totalFixedCharges,
      totalObligation: summary.totalObligation,
      fairShare: summary.fairShare,
      members: summary.members
    });
  } catch (error) {
    console.error("Get summary error:", error);
    return NextResponse.json({ message: "Failed to fetch summary." }, { status: 500 });
  }
}
