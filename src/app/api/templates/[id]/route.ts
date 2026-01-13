import { NextRequest, NextResponse } from "next/server";
import { db, templates, users } from "@/lib/db";
import { eq, and } from "drizzle-orm";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/templates/[id] - Get a single template
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const fid = request.headers.get("x-farcaster-fid");

    if (!fid) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const user = await db.query.users.findFirst({
      where: eq(users.fid, parseInt(fid)),
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    const template = await db.query.templates.findFirst({
      where: and(eq(templates.id, id), eq(templates.userId, user.id)),
    });

    if (!template) {
      return NextResponse.json(
        { error: "Template not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ template });
  } catch (error) {
    console.error("Error fetching template:", error);
    return NextResponse.json(
      { error: "Failed to fetch template" },
      { status: 500 }
    );
  }
}

// PUT /api/templates/[id] - Update a template
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const fid = request.headers.get("x-farcaster-fid");

    if (!fid) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const user = await db.query.users.findFirst({
      where: eq(users.fid, parseInt(fid)),
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Check template exists and belongs to user
    const existingTemplate = await db.query.templates.findFirst({
      where: and(eq(templates.id, id), eq(templates.userId, user.id)),
    });

    if (!existingTemplate) {
      return NextResponse.json(
        { error: "Template not found" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { name, usernames, order } = body;

    const updateData: Record<string, unknown> = {
      updatedAt: new Date(),
    };

    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length === 0) {
        return NextResponse.json(
          { error: "Template name cannot be empty" },
          { status: 400 }
        );
      }
      updateData.name = name.trim();
    }

    if (usernames !== undefined) {
      if (!Array.isArray(usernames)) {
        return NextResponse.json(
          { error: "Usernames must be an array" },
          { status: 400 }
        );
      }
      // Clean usernames
      updateData.usernames = [...new Set(
        usernames
          .map((u: string) => u.trim().replace(/^@/, ""))
          .filter((u: string) => u.length > 0)
      )];
    }

    if (order !== undefined) {
      if (typeof order !== "number") {
        return NextResponse.json(
          { error: "Order must be a number" },
          { status: 400 }
        );
      }
      updateData.order = order;
    }

    const [updatedTemplate] = await db
      .update(templates)
      .set(updateData)
      .where(and(eq(templates.id, id), eq(templates.userId, user.id)))
      .returning();

    return NextResponse.json({ template: updatedTemplate });
  } catch (error) {
    console.error("Error updating template:", error);
    return NextResponse.json(
      { error: "Failed to update template" },
      { status: 500 }
    );
  }
}

// DELETE /api/templates/[id] - Delete a template
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const fid = request.headers.get("x-farcaster-fid");

    if (!fid) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const user = await db.query.users.findFirst({
      where: eq(users.fid, parseInt(fid)),
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Check template exists and belongs to user
    const existingTemplate = await db.query.templates.findFirst({
      where: and(eq(templates.id, id), eq(templates.userId, user.id)),
    });

    if (!existingTemplate) {
      return NextResponse.json(
        { error: "Template not found" },
        { status: 404 }
      );
    }

    await db
      .delete(templates)
      .where(and(eq(templates.id, id), eq(templates.userId, user.id)));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting template:", error);
    return NextResponse.json(
      { error: "Failed to delete template" },
      { status: 500 }
    );
  }
}
