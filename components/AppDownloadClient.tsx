"use client";

import { useEffect, useState } from "react";

import Link from "next/link";
import { Check, Copy, Download, Lock, Settings2, ShieldCheck, Smartphone } from "lucide-react";
import { androidApp, type Company, shopApp, remoteApp } from "../lib/company";

/** Format the release date as a FIXED string via UTC getters. */
function formatReleaseDateUtc(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${months[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

export default function AppDownloadClient({ company }: { company: Company }) {
  const [copied, setCopied] = useState(false);
  const [session, setSession] = useState<{ signedIn: boolean; checked: boolean }>({
    signedIn: false,
    checked: false,
  });

  // Fetch session from API on mount
  useEffect(() => {
    fetch("/api/auth/session")
      .then((response) => response.json())
      .then((data) => {
        setSession({ signedIn: Boolean(data.user), checked: true });
      })
      .catch(() => {
        setSession({ signedIn: false, checked: true });
      });
  }, []);

  // All three apps presented equally
  const apps = [
    {
      key: "android" as const,
      name: "GENUM Solutions (original)",
      version: androidApp.version,
      versionCode: androidApp.versionCode,
      sizeLabel: androidApp.sizeLabel,
      arch: androidApp.arch,
      apkUrl: androidApp.apkUrl,
      updatedAt: androidApp.updatedAt,
      notes: androidApp.notes,
      minAndroid: androidApp.minAndroid,
      packageId: androidApp.packageId,
      icon: Smartphone,
      iconColor: "text-navy",
      description: "Full featured: browse, orders, tools, remote control, device management",
    },
    {
      key: "shop" as const,
      name: "GENUM Solutions Shop",
      version: shopApp.version,
      versionCode: shopApp.versionCode,
      sizeLabel: shopApp.sizeLabel,
      arch: shopApp.arch,
      apkUrl: shopApp.apkUrl,
      updatedAt: shopApp.updatedAt,
      notes: shopApp.notes,
      minAndroid: shopApp.minAndroid,
      packageId: shopApp.packageId,
      icon: Smartphone,
      iconColor: "text-slate-600",
      description:
        "Storefront: catalogue, cart, checkout, orders, printing, projects, services — remote control removed",
    },
    {
      key: "remote" as const,
      name: "GENUM Solutions Remote",
      version: remoteApp.version,
      versionCode: remoteApp.versionCode,
      sizeLabel: remoteApp.sizeLabel,
      arch: remoteApp.arch,
      apkUrl: remoteApp.apkUrl,
      updatedAt: remoteApp.updatedAt,
      notes: remoteApp.notes,
      minAndroid: remoteApp.minAndroid,
      packageId: remoteApp.packageId,
      icon: Smartphone,
      iconColor: "text-slate-600",
      description:
        "Remote control: device connection, control panel, decks, robot profiles, fleet admin — shop/catalog removed",
    },
  ];

  async function copyLink(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable - ignore */
    }
  }

  return (
    <>
      <section className="grid-paper border-b border-line">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:py-16 lg:px-8 lg:py-20">
          <p className="text-xs font-black uppercase tracking-[.24em] text-navy">Android apps</p>
          <h1 className="mt-3 max-w-2xl font-display text-3xl font-bold leading-[1.1] tracking-[-.04em] text-ink sm:text-4xl lg:text-5xl">
            Get GENUM Solutions apps on your phone.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
            Three dedicated Android apps — each built for a specific workflow. Pick the one that
            fits how you work, or install all three. All are signed by {company.name}.
          </p>
        </div>
      </section>

      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
          <div className="rounded-3xl border border-line bg-white p-6 shadow-sm sm:p-8">
            <h2 className="font-display text-xl font-bold text-ink mb-4">Download for Android</h2>
            <p className="mb-6 text-sm leading-6 text-muted">
              Direct APK download for <strong>registered users</strong> — sign in (or create a free
              account) and the download unlocks. Your phone may warn about unknown sources because
              the app isn&apos;t on Google Play yet; that&apos;s expected.
            </p>

            <div className="grid gap-6 md:grid-cols-3">
              {apps.map((app) => {
                const Icon = app.icon;
                return (
                  <div
                    key={app.key}
                    className="flex flex-col rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:border-navy/40"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Icon size={20} className={app.iconColor} aria-hidden="true" />
                      <span className="font-display text-base font-bold text-ink">{app.name}</span>
                    </div>
                    <p className="mb-4 text-xs leading-5 text-slate-500">{app.description}</p>

                    <dl className="mb-4 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-line pt-3 text-sm">
                      <div>
                        <dt className="text-xs font-bold uppercase tracking-wide text-slate-400">
                          Version
                        </dt>
                        <dd className="mt-0.5 font-semibold text-ink">
                          {app.version} (build {app.versionCode})
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-bold uppercase tracking-wide text-slate-400">
                          Size
                        </dt>
                        <dd className="mt-0.5 font-semibold text-ink">{app.sizeLabel}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-bold uppercase tracking-wide text-slate-400">
                          Requires
                        </dt>
                        <dd className="mt-0.5 font-semibold text-ink">Android {app.minAndroid}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-bold uppercase tracking-wide text-slate-400">
                          Package
                        </dt>
                        <dd className="mt-0.5 font-mono text-xs text-ink">{app.packageId}</dd>
                      </div>
                    </dl>

                    <div className="mt-auto flex flex-wrap items-center gap-2">
                      {session.checked && session.signedIn ? (
                        <>
                          <a
                            href={app.apkUrl}
                            download
                            className="inline-flex h-10 items-center gap-2 rounded-full bg-navy px-4 text-xs font-black text-white shadow-sm transition hover:bg-navy-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                          >
                            <Download size={14} aria-hidden="true" /> Download v{app.version}
                          </a>
                          <button
                            type="button"
                            onClick={() => copyLink(app.apkUrl)}
                            className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-3 text-xs font-bold text-ink transition hover:border-navy hover:text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                            aria-label={`Copy link for ${app.name}`}
                          >
                            {copied ? (
                              <Check size={14} aria-hidden="true" />
                            ) : (
                              <Copy size={14} aria-hidden="true" />
                            )}
                            {copied ? "Copied" : "Copy link"}
                          </button>
                        </>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2" aria-live="polite">
                          <Link
                            href="/login"
                            className="inline-flex h-10 items-center gap-2 rounded-full bg-navy px-4 text-xs font-black text-white shadow-sm transition hover:bg-navy-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                          >
                            <Lock size={14} aria-hidden="true" />{" "}
                            {session.checked ? "Sign in" : "Checking…"}
                          </Link>
                          <span className="text-xs font-semibold text-muted">
                            Unlocks after sign-in
                          </span>
                        </div>
                      )}
                    </div>

                    {app.updatedAt && (
                      <p className="mt-3 text-xs leading-5 text-slate-400">
                        Last published:{" "}
                        <time dateTime={app.updatedAt} className="font-semibold text-slate-500">
                          {formatReleaseDateUtc(app.updatedAt)}
                        </time>
                        {app.notes ? <span className="text-slate-500"> · {app.notes}</span> : null}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <ul className="mt-6 space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <ShieldCheck size={16} className="shrink-0 text-navy" aria-hidden="true" /> Signed
                by {company.name}
              </li>
              <li className="flex items-start gap-2">
                <Check size={16} className="mt-0.5 shrink-0 text-navy" aria-hidden="true" />{" "}
                <span>
                  If Android says &quot;App not installed&quot;, you already have a different GENUM
                  build on the phone. Uninstall it once, then install this file — Android does not
                  allow downgrades. Your cloud data returns when you sign in.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
          <h2 className="text-xs font-black uppercase tracking-[.24em] text-navy">
            Four quick steps
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Sign in",
                icon: ShieldCheck,
                body: "Create a free account or sign in — the download is reserved for registered users so every install maps to a tracked GENUM profile.",
              },
              {
                title: "Download the APK",
                icon: Download,
                body: 'Tap "Download" on the app you want — signed by GENUM SOLUTIONS PVT. LTD., no app store needed.',
              },
              {
                title: "Allow unknown sources",
                icon: Settings2,
                body: 'When your phone asks, allow installation from your browser or from \"Unknown sources\". You can turn this off again after installing.',
              },
              {
                title: "Install & open",
                icon: Smartphone,
                body: "Open the downloaded file, confirm the install, and sign in once. The app remembers your session across tools on the same device.",
              },
            ].map((step, i) => (
              <div
                key={step.title}
                className="rounded-2xl border border-line bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <step.icon size={20} className="text-navy" aria-hidden="true" />
                  <span className="text-3xl font-black text-mist/80">{i + 1}</span>
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{step.body}</p>
              </div>
            ))}
          </div>

          <p className="mt-8 text-sm leading-6 text-muted">
            Need a hand? Contact us at{" "}
            <a href={`mailto:${company.email}`} className="font-bold text-navy hover:underline">
              {company.email}
            </a>{" "}
            or call{" "}
            <a
              href={`tel:${company.phone.replace(/\s/g, "")}`}
              className="font-bold text-navy hover:underline"
            >
              {company.phone}
            </a>
            . All three apps are available above — pick the one that fits your workflow.
          </p>
        </div>
      </section>
    </>
  );
}
