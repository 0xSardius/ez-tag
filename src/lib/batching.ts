const MAX_MENTIONS_PER_CAST = 10;

/**
 * Split usernames into batches of max 10 for Farcaster's mention limit
 */
export function createBatches(usernames: string[]): string[][] {
  // Clean: trim, remove @ prefix, filter empty, dedupe
  const cleaned = [...new Set(
    usernames
      .map((u) => u.trim().replace(/^@/, ""))
      .filter((u) => u.length > 0)
  )];

  const batches: string[][] = [];

  for (let i = 0; i < cleaned.length; i += MAX_MENTIONS_PER_CAST) {
    batches.push(cleaned.slice(i, i + MAX_MENTIONS_PER_CAST));
  }

  return batches;
}

/**
 * Format a batch of usernames as mention text
 */
export function formatBatchAsText(usernames: string[]): string {
  return usernames.map((u) => `@${u}`).join(" ");
}

/**
 * Merge usernames from multiple templates and create batches
 */
export function createBatchesFromTemplates(
  templates: { usernames: string[] }[]
): string[][] {
  const allUsernames = templates.flatMap((t) => t.usernames);
  return createBatches(allUsernames);
}

/**
 * Get total unique usernames from templates
 */
export function getTotalUniqueUsernames(
  templates: { usernames: string[] }[]
): number {
  const allUsernames = templates.flatMap((t) => t.usernames);
  const cleaned = new Set(
    allUsernames
      .map((u) => u.trim().replace(/^@/, ""))
      .filter((u) => u.length > 0)
  );
  return cleaned.size;
}
