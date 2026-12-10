import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

// C1 fix (2026-09-23): fall back to the runtime-injected standard names so
// the module always boots (see payment-esewa note).
const supabaseUrl = Deno.env.get("NEXT_PUBLIC_SUPABASE_URL") ?? Deno.env.get("SUPABASE_URL") ?? "";
const supabaseAnonKey = Deno.env.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabase = createClient(supabaseUrl, supabaseServiceKey!, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, apikey, x-client-info",
};

serve(async (req) => {
  const url = new URL(req.url);

  // Handle CORS
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization, apikey, x-client-info",
      },
    });
  }

  try {
    const body = await req.body;
    const { provider, providerRef, amount, status, orderId } = body || {};

    if (!provider || !providerRef) {
      return new Response(JSON.stringify({ error: "Missing provider or provider_ref" }), {
        headers: { "Content-Type": "application/json", ...CORS_HEADERS },
        status: 400,
      });
    }

    // Append-only ledger write - never throws into caller's flow
    await supabase.from("transactions").insert({
      order_id: orderId || null,
      user_id: null,
      provider,
      provider_ref: String(providerRef),
      amount_npr: Math.max(0, Math.floor(amount || 0)),
      currency: "NPR",
      status: status || "initiated",
      raw_payload: body || {},
    });

    // If succeeded, also move the order to paid. C1 (2026-09-23): the status
    // flip + product-stock decrement are one atomic, row-locked, idempotent
    // RPC (mark_order_paid) shared with the confirm routes and edge payments,
    // so a webhook + redirect race can never double-decrement.
    if (status === "succeeded" && orderId) {
      try {
        await supabase.rpc("mark_order_paid", {
          order_id: String(orderId),
          provider_ref: String(providerRef),
        });
      } catch (rpcError) {
        console.error("mark_order_paid failed:", rpcError);
      }
    }

    return new Response(JSON.stringify({ recorded: true }), {
      headers: { "Content-Type": "application/json", ...CORS_HEADERS },
      status: 200,
    });
  } catch (error) {
    console.error("Payment webhook error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { "Content-Type": "application/json", ...CORS_HEADERS },
      status: 500,
    });
  }
});
