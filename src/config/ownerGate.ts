/**
 * Client-side owner gate configuration for the hidden Live Edit Box.
 *
 * Security note:
 * - Store ONLY the SHA-256 hex digest of your passcode below (never plaintext).
 * - To generate a new SHA-256 hash in your browser console:
 *
 *   const buf = await crypto.subtle.digest(
 *     "SHA-256",
 *     new TextEncoder().encode("YOUR_NEW_PASSCODE")
 *   );
 *   console.log([...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join(""));
 *
 * - Or in a terminal:
 *   node -e "console.log(require('crypto').createHash('sha256').update('YOUR_NEW_PASSCODE').digest('hex'))"
 */
export const OWNER_PASSCODE_SHA256 =
  "bf4f1cd9c4d5c4ae5725dd264c3262b2151fdd794419365b260b091ca8a41f75";

export const OWNER_UNLOCK_HASH = "#studio-unlock";
export const OWNER_SESSION_KEY = "portfolio-owner-unlocked-v1";

/**
 * Computes the lowercase hexadecimal SHA-256 digest of a string using Web Crypto.
 */
export async function hashPasscodeSha256(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digestBuffer = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  const digestArray = Array.from(new Uint8Array(digestBuffer));
  return digestArray.map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Constant-time string equality check for equal-length hex digests.
 */
export function constantTimeHexEqual(a: string, b: string): boolean {
  const left = a.trim().toLowerCase();
  const right = b.trim().toLowerCase();
  if (left.length === 0 || left.length !== right.length) return false;

  let diff = 0;
  for (let i = 0; i < left.length; i++) {
    diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Verifies a candidate passcode against the configured SHA-256 hex digest.
 */
export async function verifyOwnerPasscode(
  passcode: string,
  expectedHash: string = OWNER_PASSCODE_SHA256
): Promise<boolean> {
  if (!passcode.trim()) return false;
  try {
    const candidateHash = await hashPasscodeSha256(passcode);
    return constantTimeHexEqual(candidateHash, expectedHash);
  } catch {
    return false;
  }
}
