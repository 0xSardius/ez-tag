export interface ParsedCast {
  hash: string;
  username?: string;
}

/**
 * Parse a Warpcast URL or cast hash to extract the cast hash
 *
 * Supported formats:
 * - https://warpcast.com/username/0x...
 * - warpcast.com/username/0x...
 * - 0x... (direct hash)
 */
export function parseCastUrl(input: string): ParsedCast | null {
  const trimmed = input.trim();

  // Direct hash format (0x followed by hex characters)
  if (/^0x[a-fA-F0-9]+$/.test(trimmed)) {
    return { hash: trimmed };
  }

  // Warpcast URL format
  const warpcastMatch = trimmed.match(
    /(?:https?:\/\/)?warpcast\.com\/([\w.-]+)\/(0x[a-fA-F0-9]+)/i
  );
  if (warpcastMatch) {
    return {
      hash: warpcastMatch[2],
      username: warpcastMatch[1],
    };
  }

  return null;
}

/**
 * Validate if a string is a valid cast URL or hash
 */
export function isValidCastUrl(input: string): boolean {
  return parseCastUrl(input) !== null;
}

/**
 * Get a display-friendly version of the cast URL
 */
export function formatCastUrl(hash: string, username?: string): string {
  if (username) {
    return `warpcast.com/${username}/${hash.slice(0, 10)}...`;
  }
  return `${hash.slice(0, 10)}...`;
}
