import { NextResponse } from "next/server";
import { createServiceClient } from "../../../lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * 2026-12-15: PUBLIC read of a project's linked catalog components.
 *
 * The project detail page (components/ProductDetailPro.tsx) used to call
 * /api/admin/project-components, which requires a staff session, so visitors
 * always got 401 and the "Components used in this project" section never
 * rendered. This route exposes only the public link rows (productId, quantity)
 * — the same data the public RLS policy on project_components already allows.
 * Staff-only suggestions stay on the admin route.
 */
export async function GET(request: Request) {
  const projectId = new URL(request.url).searchParams.get("projectId");
  if (!projectId) return NextResponse.json({ error: "projectId is required." }, { status: 400 });

  const client = createServiceClient();
  const { data, error } = await client
    .from("project_components")
    .select("product_id, quantity")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({
    components: ((data ?? []) as { product_id: string; quantity: number }[]).map((row) => ({
      productId: row.product_id,
      quantity: row.quantity,
    })),
  });
}
