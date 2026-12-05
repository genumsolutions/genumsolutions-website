import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient, supabaseConfigured } from "../../../../lib/supabase/server";
import { checkRateLimit, clientIp } from "../../../../lib/rate-limit";
import { enforceSingleSession } from "../../../../lib/single-session";

async function jsonWithCookies(body: unknown, init?: Parameters<typeof NextResponse.json>[1]) {
  const res = NextResponse.json(body, init);
  try {
    // Next 16: cookies() returns a promise.
    for (const c of (await cookies()).getAll()) res.cookies.set(c);
  } catch {}
  return res;
}

// Creates a customer account with email + password (works for Gmail or any address).
export async function POST(request: Request) {
  if (!supabaseConfigured())
    return NextResponse.json({ error: "Accounts are not configured." }, { status: 503 });

  const limit = checkRateLimit(`register:${clientIp(request)}`, 5, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please wait a minute and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  const body = await request.json().catch(() => ({}));
  const name = String(body.name || "").trim();
  const email = String(body.email || "")
    .trim()
    .toLowerCase();
  const password = String(body.password || "");

  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 6) {
    return NextResponse.json(
      { error: "Enter a name, valid email, and password of at least 6 characters." },
      { status: 400 }
    );
  }

  // Registration is the one flow that must prove the address is real, so the
  // confirmation link returns to this host's callback (localhost rounds-trip
  // locally) and lands on the account page once the address is verified.
  const origin = new URL(request.url).origin;
  try {
    const { data, error } = await createClient().auth.signUp({
      email,
      password,
      options: {
        data: { name },
        emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent("/account?welcome=1")}`,
      },
    });

    if (error) {
      // Supabase's built-in mailer throttles confirmation emails and answers
      // 429 "over_email_send_rate_limit". That is not a server fault: a retry
      // in a minute works. Reporting it as a generic 500 told the customer to
      // "try again" with no hint why, and made the scheduled UX probe look
      // like a broken registration flow.
      const authError = error as { status?: number; code?: string; message: string };
      const rateLimited =
        authError.status === 429 ||
        /rate limit|over_email_send_rate_limit|too many requests/i.test(
          `${authError.code ?? ""} ${error.message}`
        );
      if (rateLimited) {
        return NextResponse.json(
          {
            error:
              "Confirmation emails are temporarily rate-limited. Please wait a minute and try again.",
          },
          { status: 429, headers: { "Retry-After": "60" } }
        );
      }

      const exists = /already registered|already exists/i.test(error.message);
      return NextResponse.json(
        {
          error: exists
            ? "That email is already registered. Sign in instead."
            : "Could not register. Try again.",
        },
        { status: exists ? 409 : 500 }
      );
    }
    // With email confirmation on (the project default for a real store), signUp
    // returns no session: the UI shows the "check your email" notice and offers
    // a resend instead of pretending the user is signed in.
    if (!data.session) return jsonWithCookies({ ok: true, needsEmailConfirmation: true });
    if (data.user?.id) await enforceSingleSession(data.user.id);
    return jsonWithCookies({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Accounts are temporarily unavailable. Try again." },
      { status: 503 }
    );
  }
}
