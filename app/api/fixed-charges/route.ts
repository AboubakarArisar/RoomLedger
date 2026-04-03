import { NextRequest, NextResponse } from "next/server";
import { getAuthUserFromRequest } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { serializeFixedCharge } from "@/lib/fixed-charges";
import { findRoomForMember } from "@/lib/rooms";
import FixedCharge from "@/models/fixed-charge";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUserFromRequest(request);

    if (!authUser) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    const body = await request.json();
    const roomId = body.roomId?.trim();
    const title = body.title?.trim();
    const amount = Number(body.amount);
    const monthKey = body.monthKey?.trim();

    if (!roomId || !title || !monthKey) {
      return NextResponse.json({ message: "roomId, title, amount, and monthKey are required." }, { status: 400 });
    }

    if (!/^\d{4}-\d{2}$/.test(monthKey)) {
      return NextResponse.json({ message: "monthKey must be in YYYY-MM format." }, { status: 400 });
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ message: "Amount must be greater than 0." }, { status: 400 });
    }

    await connectToDatabase();

    const room = await findRoomForMember(roomId, authUser.userId);

    if (!room) {
      return NextResponse.json({ message: "Room not found or access denied." }, { status: 403 });
    }

    const fixedCharge = await FixedCharge.create({
      roomId,
      title,
      amount,
      monthKey
    });

    return NextResponse.json(
      {
        message: "Fixed charge added successfully.",
        fixedCharge: serializeFixedCharge(fixedCharge)
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Add fixed charge error:", error);
    return NextResponse.json({ message: "Failed to add fixed charge." }, { status: 500 });
  }
}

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

    const fixedCharges = await FixedCharge.find({ roomId, monthKey: month }).sort({ createdAt: -1 });

    return NextResponse.json({
      fixedCharges: fixedCharges.map((fixedCharge) => serializeFixedCharge(fixedCharge))
    });
  } catch (error) {
    console.error("Get fixed charges error:", error);
    return NextResponse.json({ message: "Failed to fetch fixed charges." }, { status: 500 });
  }
}
