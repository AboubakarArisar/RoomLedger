import { randomBytes } from "crypto";
import { HydratedDocument, Types } from "mongoose";
import Room, { type Room as RoomShape } from "@/models/room";

export function generateInviteCode() {
  return randomBytes(4).toString("hex").toUpperCase();
}

export async function generateUniqueInviteCode() {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const inviteCode = generateInviteCode();
    const existingRoom = await Room.exists({ inviteCode });

    if (!existingRoom) {
      return inviteCode;
    }
  }

  throw new Error("Failed to generate a unique invite code.");
}

export async function findRoomForMember(roomId: string, userId: string) {
  if (!Types.ObjectId.isValid(roomId)) {
    return null;
  }

  return Room.findOne({
    _id: roomId,
    members: userId
  });
}

export function serializeRoom(room: HydratedDocument<RoomShape>) {
  return {
    id: room._id.toString(),
    name: room.name,
    inviteCode: room.inviteCode,
    createdBy: room.createdBy instanceof Types.ObjectId ? room.createdBy.toString() : String(room.createdBy),
    members: room.members.map((member) =>
      member instanceof Types.ObjectId ? member.toString() : String(member)
    ),
    createdAt: room.createdAt,
    updatedAt: room.updatedAt
  };
}
