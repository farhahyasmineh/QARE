/**
 * Demonstration password hashing utility using Web Crypto SHA-256.
 * Note: Client-side localStorage authentication is for demonstration purposes only
 * and is not a substitute for production server-side authentication.
 */
export async function hashPassword(password: string): Promise<string> {
  const salted = `qare_demo_salt::${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(salted);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Deterministic fallback for restricted non-secure contexts
  let hash = 0;
  for (let i = 0; i < salted.length; i++) {
    const chr = salted.charCodeAt(i);
    hash = (hash << 5) - hash + chr;
    hash |= 0;
  }
  return `fallback_${Math.abs(hash).toString(16)}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const computed = await hashPassword(password);
  return computed === storedHash;
}
