import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // In production behind a proxy/CDN (Vercel etc.), use x-forwarded-host
      // so the redirect goes to the actual public URL, not the internal one.
      const forwardedHost = request.headers.get("x-forwarded-host");
      const siteUrl = forwardedHost
        ? `https://${forwardedHost}`
        : origin;
      return NextResponse.redirect(`${siteUrl}${next}`);
    }

    console.error("[AUTH CALLBACK] exchangeCodeForSession failed:", error.message);
  }

  // Fall-through: no code or exchange failed
  const errorUrl = new URL("/auth", origin);
  errorUrl.searchParams.set("error", "oauth_failed");
  return NextResponse.redirect(errorUrl.toString());
}
