import type { EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { isDemo } from "@/lib/backend";
import { confirmDemo } from "@/lib/backend/demo";
import { supabase } from "@/lib/backend/live";
import { safeNext } from "@/lib/search";

// The link in the sign-up and password emails opens here.
export async function GET(request: NextRequest) {
  const p = request.nextUrl.searchParams;
  const next = safeNext(p.get("next"));
  let ok = false;
  if (isDemo) ok = await confirmDemo();
  else {
    const db = await supabase();
    const token_hash = p.get("token_hash"), type = p.get("type") as EmailOtpType | null, code = p.get("code");
    if (token_hash && type) ok = !(await db.auth.verifyOtp({ token_hash, type })).error;
    else if (code) ok = !(await db.auth.exchangeCodeForSession(code)).error;
  }
  redirect(ok ? next : `/login?link=old&next=${encodeURIComponent(next)}`);
}
