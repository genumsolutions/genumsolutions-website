import { cookies } from "next/headers";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient as createRawClient, type SupabaseClient } from "@supabase/supabase-js";

function isPlaceholder(value: string | undefined): boolean {
  if (!value) return true;
  const v = value.trim();
  if (v.length < 40) return true;
  return /replace[_-]/.test(v) || v.includes("your-project");
}

export function supabaseConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || isPlaceholder(url) || isPlaceholder(anon)) return false;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" || !u.hostname.endsWith(".supabase.co")) return false;
  } catch {
    return false;
  }
  return true;
}

function assertConfigured() {
  if (!supabaseConfigured()) throw new Error("Supabase environment variables are not set.");
}

export function supabaseServiceConfigured() {
  return supabaseConfigured() && !isPlaceholder(process.env.SUPABASE_SERVICE_ROLE_KEY);
}

// Cookie-bound client: enforces RLS for the signed-in user. Use in route handlers.
export function createClient(): SupabaseClient {
  assertConfigured();
  // Next 16: cookies() is async. Await it inside the adapter so this factory
  // keeps its synchronous signature (55 call sites) while the Supabase client's
  // own async methods do the waiting.
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        async getAll() {
          return (await cookieStore).getAll();
        },
        async setAll(cookiesToSet: { name: string; value: string; options?: CookieOptions }[]) {
          try {
            const store = await cookieStore;
            cookiesToSet.forEach(({ name, value, options }) => store.set(name, value, options));
          } catch {
            // Server Components cannot mutate cookies; middleware refreshes them instead.
          }
        },
      },
    }
  );
}

let serviceClient: SupabaseClient | null = null;

// Service-role client: bypasses RLS. SERVER-ONLY - never import from client components.
export function createServiceClient(): SupabaseClient {
  assertConfigured();
  if (
    !process.env.SUPABASE_SERVICE_ROLE_KEY ||
    isPlaceholder(process.env.SUPABASE_SERVICE_ROLE_KEY)
  )
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set.");
  if (!serviceClient) {
    serviceClient = createRawClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      {
        auth: { autoRefreshToken: false, persistSession: false },
      }
    );
  }
  return serviceClient;
}

export type SessionUser = { id: string; email: string };

// Resolves the signed-in user from the request cookies (null when logged out).
export async function getSessionUser(): Promise<SessionUser | null> {
  if (!supabaseConfigured()) return null;
  try {
    const { data } = await createClient().auth.getUser();
    if (!data.user?.email) return null;
    return { id: data.user.id, email: data.user.email };
  } catch {
    return null;
  }
}
