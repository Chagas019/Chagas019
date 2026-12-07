import { z } from "zod";
import { NextResponse } from "next/server";
import { handle, json, body } from "@/server/http";
import { SESSION_COOKIE, sessionToken, timingSafeEqualStr } from "@/lib/auth-token";

export const dynamic = "force-dynamic";

export const POST = handle(async (req) => {
  const password = process.env.APP_PASSWORD;
  const secret = process.env.SESSION_SECRET;
  if (!password) return json({ ok: true });
  if (!secret) return json({ error: "SESSION_SECRET não configurado no servidor." }, 500);
  const { password: given } = await body(req, z.object({ password: z.string().max(200) }));
  await new Promise((r) => setTimeout(r, 300)); // dificulta tentativas em massa
  // tolera espaços e maiúsculas automáticas do teclado do celular
  if (!timingSafeEqualStr(given.trim().toLowerCase(), password.trim().toLowerCase())) return json({ error: "Senha incorreta." }, 401);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await sessionToken(password, secret), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && req.url.startsWith("https"),
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
});
