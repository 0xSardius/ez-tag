import { NextRequest, NextResponse } from "next/server";
import { upsertUser, type AuthPayload } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { fid, username, displayName, pfpUrl } = body as AuthPayload;

    if (!fid || typeof fid !== "number") {
      return NextResponse.json(
        { error: "Invalid FID" },
        { status: 400 }
      );
    }

    const user = await upsertUser({
      fid,
      username,
      displayName,
      pfpUrl,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        fid: user.fid,
        username: user.username,
        displayName: user.displayName,
        pfpUrl: user.pfpUrl,
      },
    });
  } catch (error) {
    console.error("Auth error:", error);
    return NextResponse.json(
      { error: "Authentication failed" },
      { status: 500 }
    );
  }
}
