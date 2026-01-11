import { db, users } from "./db";
import { eq } from "drizzle-orm";

export interface AuthPayload {
  fid: number;
  username?: string;
  displayName?: string;
  pfpUrl?: string;
}

export async function upsertUser(payload: AuthPayload) {
  const { fid, username, displayName, pfpUrl } = payload;

  // Check if user exists
  const existingUser = await db.query.users.findFirst({
    where: eq(users.fid, fid),
  });

  if (existingUser) {
    // Update existing user
    const [updatedUser] = await db
      .update(users)
      .set({
        username,
        displayName,
        pfpUrl,
        updatedAt: new Date(),
      })
      .where(eq(users.fid, fid))
      .returning();

    return updatedUser;
  }

  // Create new user
  const [newUser] = await db
    .insert(users)
    .values({
      fid,
      username,
      displayName,
      pfpUrl,
    })
    .returning();

  return newUser;
}

export async function getUserByFid(fid: number) {
  return db.query.users.findFirst({
    where: eq(users.fid, fid),
  });
}
