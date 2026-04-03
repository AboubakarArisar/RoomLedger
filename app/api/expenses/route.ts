import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";
import { serializeExpense, toMonthKey } from "@/lib/expenses";
import { findRoomForMember } from "@/lib/rooms";
import Expense from "@/models/expense";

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
    const paidBy = body.paidBy?.trim();
    const rawDate = body.date;

    if (!roomId || !title || !paidBy || !rawDate) {
      return NextResponse.json(
        { message: "roomId, title, amount, paidBy, and date are required." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ message: "Amount must be greater than 0." }, { status: 400 });
    }

    const expenseDate = new Date(rawDate);

    if (Number.isNaN(expenseDate.getTime())) {
      return NextResponse.json({ message: "Date must be a valid date." }, { status: 400 });
    }

    await connectToDatabase();

    const room = await findRoomForMember(roomId, authUser.userId);

    if (!room) {
      return NextResponse.json({ message: "Room not found or access denied." }, { status: 403 });
    }

    const payerIsMember = room.members.some((member) => member.toString() === paidBy);

    if (!payerIsMember) {
      return NextResponse.json({ message: "paidBy must belong to the room." }, { status: 400 });
    }

    const expense = await Expense.create({
      roomId,
      title,
      amount,
      paidBy,
      date: expenseDate,
      monthKey: toMonthKey(expenseDate)
    });

    return NextResponse.json(
      {
        message: "Expense added successfully.",
        expense: serializeExpense(expense)
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Add expense error:", error);
    return NextResponse.json({ message: "Failed to add expense." }, { status: 500 });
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

    const expenses = await Expense.find({ roomId, monthKey: month }).sort({ date: -1, createdAt: -1 });

    return NextResponse.json({
      expenses: expenses.map((expense) => serializeExpense(expense))
    });
  } catch (error) {
    console.error("Get expenses error:", error);
    return NextResponse.json({ message: "Failed to fetch expenses." }, { status: 500 });
  }
}
