import { HydratedDocument, Types } from "mongoose";
import { type Expense } from "@/models/expense";

export function toMonthKey(value: Date) {
  const year = value.getUTCFullYear();
  const month = String(value.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function serializeExpense(expense: HydratedDocument<Expense>) {
  return {
    id: expense._id.toString(),
    roomId: expense.roomId instanceof Types.ObjectId ? expense.roomId.toString() : String(expense.roomId),
    title: expense.title,
    amount: expense.amount,
    paidBy: expense.paidBy instanceof Types.ObjectId ? expense.paidBy.toString() : String(expense.paidBy),
    date: expense.date,
    monthKey: expense.monthKey,
    createdAt: expense.createdAt,
    updatedAt: expense.updatedAt
  };
}
