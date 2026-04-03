import { HydratedDocument, Types } from "mongoose";
import { type Expense } from "@/models/expense";
import { type FixedCharge } from "@/models/fixed-charge";

type SummaryMemberInput = {
  id: string;
  name: string;
  email: string;
};

type SummaryExpenseInput = HydratedDocument<Expense>;
type SummaryFixedChargeInput = HydratedDocument<FixedCharge>;

function roundCurrency(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function buildRoomSummary(
  members: SummaryMemberInput[],
  expenses: SummaryExpenseInput[],
  fixedCharges: SummaryFixedChargeInput[]
) {
  const totalSpending = roundCurrency(expenses.reduce((sum, expense) => sum + expense.amount, 0));
  const totalFixedCharges = roundCurrency(
    fixedCharges.reduce((sum, fixedCharge) => sum + fixedCharge.amount, 0)
  );
  const totalObligation = roundCurrency(totalSpending + totalFixedCharges);
  const fairShare = members.length > 0 ? roundCurrency(totalObligation / members.length) : 0;

  const paidByMember = new Map<string, number>();

  for (const member of members) {
    paidByMember.set(member.id, 0);
  }

  for (const expense of expenses) {
    const paidBy = expense.paidBy instanceof Types.ObjectId ? expense.paidBy.toString() : String(expense.paidBy);
    paidByMember.set(paidBy, roundCurrency((paidByMember.get(paidBy) ?? 0) + expense.amount));
  }

  const memberSummaries = members.map((member) => {
    const paid = roundCurrency(paidByMember.get(member.id) ?? 0);
    const balance = roundCurrency(paid - fairShare);

    return {
      userId: member.id,
      name: member.name,
      email: member.email,
      paid,
      fairShare,
      balance
    };
  });

  return {
    totalSpending,
    totalFixedCharges,
    totalObligation,
    fairShare,
    members: memberSummaries
  };
}
