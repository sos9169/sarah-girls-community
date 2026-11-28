"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { readApiJson } from "@/lib/client-api";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/admin";

  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await readApiJson<{ ok: boolean; error?: string }>(response);
      if (!response.ok || !result.ok) {
        setError(result.error || "الرقم السري غير صحيح");
      } else {
        router.push(nextUrl);
        router.refresh();
      }
    } catch {
      setError("خطأ في الاتصال بالخادم");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleLogin}
      className="luxury-surface holographic-border w-full max-w-md space-y-6 rounded-[2.25rem] p-7 text-center sm:p-9"
    >
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--color-blush)] bg-[rgba(244,143,177,0.16)] text-3xl shadow-lg">
        🔒
      </div>
      <div className="space-y-2">
        <span className="section-kicker">منطقة الإدارة المحمية</span>
        <h1 className="text-2xl font-black sm:text-3xl">
          دخول لوحة تحكم الأدمن
        </h1>
        <p className="text-xs leading-6 text-[var(--color-ink-soft)]">
          أدخل الرقم السري المعتمد للوصول إلى إدارة الموديلات، الأسعار، الطلبات،
          وإعدادات موقع Sarah Girls Community.
        </p>
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs font-bold text-rose-200">
          {error}
        </div>
      ) : null}

      <div className="text-right">
        <label className="mb-1.5 block text-xs font-bold">الرقم السري</label>
        <input
          type="password"
          required
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••"
          className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-3.5 text-center text-base tracking-widest outline-none focus:border-[var(--color-blush)]"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="btn-3d-primary w-full py-3.5 text-sm font-black"
      >
        {loading ? "جاري التحقق..." : "دخول لوحة التحكم ↗"}
      </button>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <div
      className="flex min-h-screen items-center justify-center p-4"
      dir="rtl"
    >
      <Suspense fallback={null}>
        <LoginFormInner />
      </Suspense>
    </div>
  );
}
