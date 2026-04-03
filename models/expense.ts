import { Model, Schema, Types, model, models } from "mongoose";

export type Expense = {
  roomId: Types.ObjectId;
  title: string;
  amount: number;
  paidBy: Types.ObjectId;
  date: Date;
  monthKey: string;
  createdAt: Date;
  updatedAt: Date;
};

type ExpenseModel = Model<Expense>;

const expenseSchema = new Schema<Expense, ExpenseModel>(
  {
    roomId: {
      type: Schema.Types.ObjectId,
      ref: "Room",
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    paidBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    monthKey: {
      type: String,
      required: true,
      index: true,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

expenseSchema.index({ roomId: 1, monthKey: 1, date: -1 });

const Expense =
  (models.Expense as ExpenseModel | undefined) || model<Expense, ExpenseModel>("Expense", expenseSchema);

export default Expense;
