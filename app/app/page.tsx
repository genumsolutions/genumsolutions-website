import type { Metadata } from "next";
import PageShell from "../../components/PageShell";
import AppDownloadClient from "../../components/AppDownloadClient";
import { getCompany } from "../../lib/company-store";
import { getDownloadApps } from "../../lib/download-apps";

export const metadata: Metadata = {
  title: "Android App - GENUM Solutions",
  description:
    "Download GENUM Solutions Android apps: original (browsing, orders, tools, remote control), Shop (catalogue, cart, checkout, orders, printing, projects, services), or Remote (Home, Projects, preferences, admin panel).",
};

export const dynamic = "force-dynamic";

export default async function AppDownloadPage() {
  // Version/size/URLs come from the live release manifests on every request;
  // brand/contact details come from the shared company_info table.
  const [{ apps, liveDataUnavailable }, company] = await Promise.all([
    getDownloadApps(),
    getCompany(),
  ]);
  return (
    <PageShell>
      <AppDownloadClient company={company} apps={apps} liveDataUnavailable={liveDataUnavailable} />
    </PageShell>
  );
}
