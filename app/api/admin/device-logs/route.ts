import { NextResponse } from "next/server";
import { isStaffRequest } from "../../../../lib/admin";
import { fetchDeviceLogs } from "../../../../lib/ecosystem-sync";

export async function GET() {
  if (!(await isStaffRequest()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const rows = await fetchDeviceLogs(100);
    return NextResponse.json({ rows });
  } catch (error) {
    console.error("Device logs failed", error);
    return NextResponse.json({ error: "Could not load device logs." }, { status: 500 });
  }
}
