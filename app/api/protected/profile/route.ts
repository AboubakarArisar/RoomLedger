import { NextRequest, NextResponse } from "next/server";
import { getTokenFromRequest, verifyAuthToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const token = getTokenFromRequest(request);

    if (!token) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    const payload = await verifyAuthToken(token);

    return NextResponse.json({
      message: "Protected profile fetched successfully.",
      user: payload
    });
  } catch (error) {
    console.error("Protected profile error:", error);
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }
}
