const SESSION_COOKIE_NAME = "sgc_admin_session";
const SESSION_LIFETIME_MS = 1000 * 60 * 60 * 24; // 24 hours

function getSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (process.env.NODE_ENV === "production" && (!secret || secret.length < 32)) {
    throw new Error("ADMIN_SESSION_SECRET must be set to at least 32 characters in production");
  }
  if (!secret || secret.length < 16) {
    return "sarah-girls-community-secret-key-2026";
  }
  return secret;
}

export function isAdminSessionSecretConfigured() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  const password = process.env.ADMIN_PASSWORD;
  return Boolean(secret && secret.length >= 32 && password && password.length >= 12);
}

export function getAdminPassword() {
  return process.env.ADMIN_PASSWORD || "241001";
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a[i] ^ b[i];
  }
  return result === 0;
}

async function getHmacKey() {
  const encoder = new TextEncoder();
  return await crypto.subtle.importKey(
    "raw",
    encoder.encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
}

async function sign(value: string) {
  const encoder = new TextEncoder();
  const key = await getHmacKey();
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function createSessionToken() {
  const expires = Date.now() + SESSION_LIFETIME_MS;
  const nonceBytes = new Uint8Array(12);
  crypto.getRandomValues(nonceBytes);
  const nonce = Array.from(nonceBytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  const payload = `${expires}.${nonce}`;
  const signature = await sign(payload);
  return `${payload}.${signature}`;
}

export async function verifySessionToken(token: string | undefined | null) {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expiresRaw, nonce, signature] = parts;
  const expires = Number(expiresRaw);
  if (!Number.isFinite(expires) || expires < Date.now()) return false;
  try {
    const expected = await sign(`${expiresRaw}.${nonce}`);
    const encoder = new TextEncoder();
    return timingSafeEqual(encoder.encode(signature), encoder.encode(expected));
  } catch {
    // Missing production configuration must reject the session, not crash middleware.
    return false;
  }
}

export async function verifyPassword(attempt: string, customStoredPassword?: string) {
  const expected = customStoredPassword || getAdminPassword();
  if (attempt === expected) {
    return true;
  }
  const encoder = new TextEncoder();
  const attemptArr = encoder.encode(attempt || "");
  const expectedArr = encoder.encode(expected);
  if (attemptArr.length !== expectedArr.length) return false;
  return timingSafeEqual(attemptArr, expectedArr);
}

export const SESSION_COOKIE = SESSION_COOKIE_NAME;
export const SESSION_MAX_AGE_SECONDS = Math.floor(SESSION_LIFETIME_MS / 1000);
