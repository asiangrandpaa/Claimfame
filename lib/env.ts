import "server-only";

/**
 * Read a key/token from the environment with any whitespace removed. Copy-pasting a key
 * into a dashboard can add line breaks, which make it an invalid HTTP header value.
 */
export function envKey(name: string): string | undefined {
  const value = process.env[name]?.replace(/\s+/g, "");
  return value || undefined;
}
