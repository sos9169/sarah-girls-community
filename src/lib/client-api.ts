export async function readApiJson<T>(response: Response): Promise<T> {
  const body = await response.text();
  try {
    return JSON.parse(body) as T;
  } catch {
    throw new Error(
      response.ok
        ? "استجابة الخادم غير مفهومة. جرّب مرة أخرى."
        : `تعذر إتمام العملية الآن (HTTP ${response.status}). جرّب مرة أخرى.`,
    );
  }
}
