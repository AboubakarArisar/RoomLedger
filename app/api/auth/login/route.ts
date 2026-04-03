import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { setAuthCookie, signAuthToken } from "@/lib/auth";
import User from "@/models/user";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = body.email?.trim().toLowerCase();
    const password = body.password?.trim();

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json({ message: "Invalid credentials." }, { status: 401 });
    }

    const passwordMatches = await user.comparePassword(password);

    if (!passwordMatches) {
      return NextResponse.json({ message: "Invalid credentials." }, { status: 401 });
    }

    const token = await signAuthToken({
      userId: user._id.toString(),
      email: user.email,
      name: user.name
    });

    const response = NextResponse.json({
      message: "Login successful.",
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email
      }
    });

    setAuthCookie(response, token);

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ message: "Failed to log in." }, { status: 500 });
  }
}
