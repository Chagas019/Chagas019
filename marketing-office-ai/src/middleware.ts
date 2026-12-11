import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, sessionToken, timingSafeEqualStr } from "@/lib/auth-token";

// Proteção opcional por senha (APP_PASSWORD). Sem a variável, o acesso é livre (uso local).
export async function middleware(req: NextRequest) {
  const password = process.env.APP_PASSWORD;
  if (!password) return NextResponse.next();
  const { pathname } = req.nextUrl;
  if (pathname === "/login" || pathname.startsWith("/api/auth/")) return NextResponse.next();
  const secret = process.env.SESSION_SECRET || "";
  const cookie = req.cookies.get(SESSION_COOKIE)?.value ?? "";
  if (secret && cookie && timingSafeEqualStr(cookie, await sessionToken(password, secret))) return NextResponse.next();
  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "Faça login para continuar." }, { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = `?next=${encodeURIComponent(pathname)}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/((?!_next/|favicon|icon).*)"] };
