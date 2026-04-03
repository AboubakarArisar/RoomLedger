import { HydratedDocument, Types } from "mongoose";
import { type FixedCharge } from "@/models/fixed-charge";

export function serializeFixedCharge(fixedCharge: HydratedDocument<FixedCharge>) {
  return {
    id: fixedCharge._id.toString(),
    roomId:
      fixedCharge.roomId instanceof Types.ObjectId ? fixedCharge.roomId.toString() : String(fixedCharge.roomId),
    title: fixedCharge.title,
    amount: fixedCharge.amount,
    monthKey: fixedCharge.monthKey,
    createdAt: fixedCharge.createdAt,
    updatedAt: fixedCharge.updatedAt
  };
}
