import type { Metadata } from "next";
import PageShell from "../../components/PageShell";
import AppDownloadClient from "../../components/AppDownloadClient";
import { getCompany } from "../../lib/company-store";


export const metadata: Metadata = {
  title: "Android App - GENUM Solutions",
  description:
    "Download GENUM Solutions Android apps: original (browsing, orders, tools, remote control), Shop (catalogue, cart, checkout, orders, printing, projects, services), or Remote (device connection, control panel, robot profiles, fleet admin).",
};

export const dynamic = "force-dynamic";

export default async function AppDownloadPage() {
  // Company brand/contact details come from the shared company_info table.
  const company = await getCompany();
  return (
    <PageShell>
      <AppDownloadClient company={company} />
    </PageShell>
  );
}
