import { Model, Schema, Types, model, models } from "mongoose";

export type FixedCharge = {
  roomId: Types.ObjectId;
  title: string;
  amount: number;
  monthKey: string;
  createdAt: Date;
  updatedAt: Date;
};

type FixedChargeModel = Model<FixedCharge>;

const fixedChargeSchema = new Schema<FixedCharge, FixedChargeModel>(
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
    monthKey: {
      type: String,
      required: true,
      trim: true,
      index: true
    }
  },
  {
    timestamps: true
  }
);

fixedChargeSchema.index({ roomId: 1, monthKey: 1, createdAt: -1 });

const FixedCharge =
  (models.FixedCharge as FixedChargeModel | undefined) ||
  model<FixedCharge, FixedChargeModel>("FixedCharge", fixedChargeSchema);

export default FixedCharge;
