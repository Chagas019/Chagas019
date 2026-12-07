"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { Spinner } from "@/components/ui";

function LoginForm() {
  const params = useSearchParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api("/api/auth/login", { method: "POST", json: { password } });
      const next = params.get("next");
      window.location.href = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[radial-gradient(ellipse_at_top,#1c2d66_0%,#070b1d_70%)] p-4">
      <form onSubmit={submit} className="panel w-full max-w-sm p-6 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon.svg" alt="" width={56} height={56} className="mx-auto" style={{ imageRendering: "pixelated" }} />
        <h1 className="pixel-title mt-3 text-3xl font-bold text-sun-400">Marketing Office AI</h1>
        <p className="mt-1 text-sm text-blue-200/80">Sua agência de marketing. Sua equipe. Sua inteligência artificial.</p>
        <label className="mt-5 block text-left">
          <span className="label">Senha de acesso</span>
          <input className="input" type="password" autoFocus autoCapitalize="none" autoCorrect="off" autoComplete="current-password" spellCheck={false} value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && <p className="mt-2 text-sm text-red-300" role="alert">{error}</p>}
        <button className="btn btn-primary mt-4 w-full" disabled={busy}>{busy && <Spinner size={14} />} Entrar no escritório</button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
