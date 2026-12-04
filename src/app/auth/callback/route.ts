import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = request.nextUrl.searchParams.get("next") || "/cliente";
  const safeNext =
    next.startsWith("/") && !next.startsWith("//") ? next : "/cliente";
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safeNext, request.url));
  }
  return NextResponse.redirect(
    new URL("/login?error=No%20se%20pudo%20validar%20el%20enlace", request.url),
  );
}
