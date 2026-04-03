import { Model, Schema, Types, model, models } from "mongoose";

export type Room = {
  name: string;
  inviteCode: string;
  createdBy: Types.ObjectId;
  members: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
};

type RoomModel = Model<Room>;

const roomSchema = new Schema<Room, RoomModel>(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    inviteCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    members: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
      }
    ]
  },
  {
    timestamps: true
  }
);

const Room = (models.Room as RoomModel | undefined) || model<Room, RoomModel>("Room", roomSchema);

export default Room;
