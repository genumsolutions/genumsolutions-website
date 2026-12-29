import { NextResponse } from "next/server";
import { isStaffRequest } from "../../../../lib/admin";
import {
  getProjectCategories,
  saveProjectCategory,
} from "../../../../lib/project-categories-store";
import { logActivity } from "../../../../lib/activity";
import { revalidateProjectCategories } from "../../../../lib/revalidate";

// Project categories (the 7 canonical slugs) — staff read + edit.
// No create/delete here: the slug set is fixed by the app catalog, so the UI
// only edits name, icon, car_type, deck_type and sort_order on existing rows.
export async function GET() {
  if (!(await isStaffRequest()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    return NextResponse.json({ categories: await getProjectCategories() });
  } catch (error) {
    console.error("Admin project categories load failed", error);
    return NextResponse.json({ error: "Could not load project categories." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!(await isStaffRequest()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = (await request.json().catch(() => null)) as {
      id?: string;
      name?: string;
      icon?: string;
      car_type?: string | null;
      deck_type?: string;
      sort_order?: number;
    } | null;
    if (!body?.id || !body?.name?.trim())
      return NextResponse.json({ error: "Category id and name are required." }, { status: 400 });
    const deck = String(body.deck_type ?? "drive").trim();
    if (!["drive", "relay", "flight", "monitor", "remote"].includes(deck))
      return NextResponse.json({ error: "Unknown deck type." }, { status: 400 });
    const category = await saveProjectCategory({
      id: String(body.id),
      name: String(body.name),
      icon: String(body.icon ?? ""),
      car_type: body.car_type ?? null,
      deck_type: deck,
      sort_order: Number(body.sort_order ?? 0),
    });
    await logActivity({
      action: "project_category.saved",
      entityType: "project_categories",
      entityId: category.id,
      details: { name: category.name },
    });
    revalidateProjectCategories();
    return NextResponse.json({ ok: true, category });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save the category.";
    console.error("Admin project category save failed", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
