import bcrypt from "bcryptjs";
import { Model, Schema, model, models } from "mongoose";

export type User = {
  name: string;
  email: string;
  password: string;
};

type UserMethods = {
  comparePassword(candidatePassword: string): Promise<boolean>;
};

type UserModel = Model<User, {}, UserMethods>;

const userSchema = new Schema<User, UserModel, UserMethods>(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true,
      minlength: 6
    }
  },
  {
    timestamps: true
  }
);

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) {
    return next();
  }

  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.method("comparePassword", function comparePassword(candidatePassword: string) {
  return bcrypt.compare(candidatePassword, this.password);
});

const User = (models.User as UserModel | undefined) || model<User, UserModel>("User", userSchema);

export default User;
