import { NextRequest, NextResponse } from "next/server";
import { db, templates, users } from "@/lib/db";
import { eq, asc } from "drizzle-orm";

// GET /api/templates - Get all templates for a user
export async function GET(request: NextRequest) {
  try {
    const fid = request.headers.get("x-farcaster-fid");

    if (!fid) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get user by FID
    const user = await db.query.users.findFirst({
      where: eq(users.fid, parseInt(fid)),
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Get all templates for user, ordered by order field
    const userTemplates = await db.query.templates.findMany({
      where: eq(templates.userId, user.id),
      orderBy: [asc(templates.order), asc(templates.createdAt)],
    });

    return NextResponse.json({ templates: userTemplates });
  } catch (error) {
    console.error("Error fetching templates:", error);
    return NextResponse.json(
      { error: "Failed to fetch templates" },
      { status: 500 }
    );
  }
}

// POST /api/templates - Create a new template
export async function POST(request: NextRequest) {
  try {
    const fid = request.headers.get("x-farcaster-fid");

    if (!fid) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, usernames } = body;

    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return NextResponse.json(
        { error: "Template name is required" },
        { status: 400 }
      );
    }

    if (!Array.isArray(usernames)) {
      return NextResponse.json(
        { error: "Usernames must be an array" },
        { status: 400 }
      );
    }

    // Get user by FID
    const user = await db.query.users.findFirst({
      where: eq(users.fid, parseInt(fid)),
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Clean usernames: trim, remove @ prefix, filter empty, dedupe
    const cleanedUsernames = [...new Set(
      usernames
        .map((u: string) => u.trim().replace(/^@/, ""))
        .filter((u: string) => u.length > 0)
    )];

    // Get max order for user's templates
    const existingTemplates = await db.query.templates.findMany({
      where: eq(templates.userId, user.id),
    });
    const maxOrder = existingTemplates.reduce(
      (max, t) => Math.max(max, t.order ?? 0),
      -1
    );

    // Create template
    const [template] = await db
      .insert(templates)
      .values({
        userId: user.id,
        name: name.trim(),
        usernames: cleanedUsernames,
        order: maxOrder + 1,
      })
      .returning();

    return NextResponse.json({ template }, { status: 201 });
  } catch (error) {
    console.error("Error creating template:", error);
    return NextResponse.json(
      { error: "Failed to create template" },
      { status: 500 }
    );
  }
}
