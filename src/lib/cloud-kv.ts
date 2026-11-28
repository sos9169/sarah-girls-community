// Persistent Cloud KV (Upstash Redis REST) + Local FS fallback
// Uses the same Upstash Redis pattern as Baghdad-International & IMAGE-Investments

const UPSTASH_URL = (
  process.env.KV_REST_API_URL ||
  process.env.UPSTASH_REDIS_REST_URL ||
  ""
).replace(/\/+$/, "");

const UPSTASH_TOKEN =
  process.env.KV_REST_API_TOKEN ||
  process.env.UPSTASH_REDIS_REST_TOKEN ||
  "";

export function isCloudKvConfigured() {
  return Boolean(UPSTASH_URL && UPSTASH_TOKEN);
}

export async function kvGetJson<T>(key: string): Promise<T | null> {
  if (!UPSTASH_URL || !UPSTASH_TOKEN) return null;

  try {
    const res = await fetch(`${UPSTASH_URL}/get/${encodeURIComponent(key)}`, {
      headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: unknown };
    if (!data || data.result === null || data.result === undefined) {
      return null;
    }
    if (typeof data.result === "string") {
      return JSON.parse(data.result) as T;
    }
    return data.result as T;
  } catch {
    return null;
  }
}

export async function kvSetJson(key: string, value: unknown): Promise<boolean> {
  if (!UPSTASH_URL || !UPSTASH_TOKEN) return false;

  try {
    const serialized = JSON.stringify(value);
    const res = await fetch(`${UPSTASH_URL}/set/${encodeURIComponent(key)}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${UPSTASH_TOKEN}`,
        "Content-Type": "text/plain; charset=utf-8",
      },
      body: serialized,
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  }
}
