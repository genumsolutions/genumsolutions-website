"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Download,
  Lock,
  MonitorSmartphone,
  Settings2,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { androidApp, refreshAndroidAppInfo, type AppInfo, type Company } from "../lib/company";

/**
 * Hydration-safe (2026-09-27): format the release date as a FIXED string via
 * UTC getters. `toLocaleDateString` during SSR made the server HTML depend on
 * the server's TZ/ICU while the client re-rendered with the device's — the
 * text mismatch tripped React #418/#423/#425 on /app in the 60-load ux-audit.
 * A pure UTC formatter renders identically on both sides (and matches what
 * release.json's Nepali publisher means: the UTC calendar day it uploaded).
 */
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

export default function AppDownloadClient({
  company,
  initial,
}: {
  company: Company;
  initial?: AppInfo;
}) {
  const [copied, setCopied] = useState(false);
  const [session, setSession] = useState<{ signedIn: boolean; checked: boolean }>({
    signedIn: false,
    checked: false,
  });
  // Every rendered value (version, size, arch, download/release URLs) comes
  // from this state. `initial` is the SSR-fetched live manifest (from the /app
  // server component) so the first paint is already the real released build.
  // When absent (legacy callers, offline), seed from the bundled fallback and
  // refresh from release.json on mount. Nothing reads the module-level object
  // directly, so the page is fully dynamic.
  const [appInfo, setAppInfo] = useState(() => ({
    version: (initial?.version ?? androidApp.version) || "",
    versionCode: initial?.versionCode ?? androidApp.versionCode,
    sizeLabel: initial?.sizeLabel ?? androidApp.sizeLabel,
    arch: initial?.arch ?? androidApp.arch,
    apkUrl: initial?.apkUrl ?? androidApp.apkUrl,
    releaseUrl: initial?.releaseUrl ?? androidApp.releaseUrl,
    notes: initial?.notes ?? androidApp.notes,
    updatedAt: initial?.updatedAt ?? androidApp.updatedAt,
    minAndroid: initial?.minAndroid ?? androidApp.minAndroid,
    packageId: initial?.packageId ?? androidApp.packageId,
  }));

  useEffect(() => {
    let active = true;
    refreshAndroidAppInfo().then((info) => {
      if (active) {
        setAppInfo({
          version: info.version,
          versionCode: info.versionCode,
          sizeLabel: info.sizeLabel,
          arch: info.arch,
          apkUrl: info.apkUrl,
          releaseUrl: info.releaseUrl,
          notes: info.notes,
          updatedAt: info.updatedAt,
          minAndroid: info.minAndroid,
          packageId: info.packageId,
        });
      }
    });
    // Download gate (2026-09-22): only registered users may download. The
    // session check runs client-side against the shared auth cookie; the page
    // itself stays public so guests can read the specs.
    fetch("/api/auth/session")
      .then((response) => response.json())
      .then((data) => {
        if (active) setSession({ signedIn: Boolean(data.user), checked: true });
      })
      .catch(() => {
        if (active) setSession({ signedIn: false, checked: true });
      });
    return () => {
      active = false;
    };
  }, []);

  const steps = [
    {
      title: "Sign in",
      icon: ShieldCheck,
      body: "Create a free account or sign in — the download is reserved for registered users so every install maps to a tracked GENUM profile.",
    },
    {
      title: "Download the APK",
      icon: Download,
      body: `Tap "Download" to grab v${appInfo.version} (build ${appInfo.versionCode}, ${appInfo.sizeLabel}, ${appInfo.arch}) — signed by ${company.name}, no app store needed.`,
    },
    {
      title: "Allow unknown sources",
      icon: Settings2,
      body: 'When your phone asks, allow installation from your browser or from "Unknown sources". You can turn this off again after installing.',
    },
    {
      title: "Install & open",
      icon: Smartphone,
      body: "Open the downloaded file, confirm the install, and sign in once. The app remembers your session across tools on the same device.",
    },
  ];

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(appInfo.apkUrl);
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
          <p className="text-xs font-black uppercase tracking-[.24em] text-navy">Android app</p>
          <h1 className="mt-3 max-w-2xl font-display text-3xl font-bold leading-[1.1] tracking-[-.04em] text-ink sm:text-4xl lg:text-5xl">
            Get the {company.shortName} app on your phone.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
            Browsing, orders, tools, and device controls — including Robo Car — in one native app
            for Android. Version {appInfo.version} (build {appInfo.versionCode}) ·{" "}
            {appInfo.sizeLabel} · {appInfo.arch}.
          </p>
        </div>
      </section>

      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
          <div className="rounded-3xl border border-line bg-white p-6 shadow-sm sm:p-8">
            <div className="grid items-center gap-6 lg:grid-cols-[1.2fr_1fr]">
              <div>
                <h2 className="font-display text-xl font-bold text-ink">Download for Android</h2>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Direct APK download for <strong>registered users</strong> — sign in (or create a
                  free account) and the download unlocks. Your phone may warn about unknown sources
                  because the app isn&apos;t on Google Play yet; that&apos;s expected.
                </p>
                <ul className="mt-4 space-y-2 text-sm text-slate-600">
                  <li className="flex items-center gap-2">
                    <ShieldCheck size={16} className="shrink-0 text-navy" aria-hidden="true" />{" "}
                    Signed by {company.name}
                  </li>
                  <li className="flex items-center gap-2">
                    <MonitorSmartphone
                      size={16}
                      className="shrink-0 text-navy"
                      aria-hidden="true"
                    />{" "}
                    {appInfo.arch} · {appInfo.sizeLabel} download
                  </li>
                  <li className="flex items-start gap-2">
                    <Check size={16} className="mt-0.5 shrink-0 text-navy" aria-hidden="true" />
                    <span>
                      If Android says “App not installed”, uninstall the older GENUM build once and
                      install this file again — the signing key changed. Your cloud data returns
                      when you sign in.
                    </span>
                  </li>
                </ul>
                <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-4 text-sm">
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-slate-400">
                      Version
                    </dt>
                    <dd className="mt-0.5 font-semibold text-ink">
                      {appInfo.version} (build {appInfo.versionCode})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-slate-400">
                      Size
                    </dt>
                    <dd className="mt-0.5 font-semibold text-ink">{appInfo.sizeLabel}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-slate-400">
                      Requires
                    </dt>
                    <dd className="mt-0.5 font-semibold text-ink">Android {appInfo.minAndroid}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-slate-400">
                      Package
                    </dt>
                    <dd className="mt-0.5 font-mono text-xs text-ink">{appInfo.packageId}</dd>
                  </div>
                </dl>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {session.checked && session.signedIn ? (
                    <>
                      <a
                        href={appInfo.apkUrl}
                        download
                        className="inline-flex h-12 items-center gap-2 rounded-full bg-navy px-6 text-sm font-black text-white shadow-sm transition hover:bg-navy-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                      >
                        <Download size={16} aria-hidden="true" />
                        Download v{appInfo.version}
                      </a>
                      <button
                        type="button"
                        onClick={copyLink}
                        className="inline-flex h-12 items-center gap-2 rounded-full border border-line bg-white px-5 text-sm font-bold text-ink transition hover:border-navy hover:text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                      >
                        {copied ? (
                          <Check size={16} aria-hidden="true" />
                        ) : (
                          <Copy size={16} aria-hidden="true" />
                        )}
                        {copied ? "Link copied" : "Copy direct link"}
                      </button>
                    </>
                  ) : (
                    <div className="flex flex-wrap items-center gap-3" aria-live="polite">
                      <Link
                        href="/login"
                        className="inline-flex h-12 items-center gap-2 rounded-full bg-navy px-6 text-sm font-black text-white shadow-sm transition hover:bg-navy-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                      >
                        <Lock size={16} aria-hidden="true" />
                        {session.checked ? "Sign in to download" : "Checking sign-in…"}
                      </Link>
                      <span className="text-xs font-semibold text-muted">
                        The APK link unlocks for registered users.
                      </span>
                    </div>
                  )}
                </div>

                {appInfo.updatedAt && (
                  <p className="mt-4 text-xs leading-5 text-slate-400">
                    Last published:{" "}
                    <time dateTime={appInfo.updatedAt} className="font-semibold text-slate-500">
                      {formatReleaseDateUtc(appInfo.updatedAt)}
                    </time>
                    {appInfo.notes ? (
                      <span className="text-slate-500"> · {appInfo.notes}</span>
                    ) : null}
                  </p>
                )}
              </div>

              <div className="hidden justify-center lg:flex" aria-hidden="true">
                <div className="flex h-40 w-40 items-center justify-center rounded-[2.2rem] bg-gradient-to-br from-navy to-navy-dark shadow-xl ring-1 ring-navy/20">
                  <Smartphone size={56} className="text-white" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
          <h2 className="text-xs font-black uppercase tracking-[.24em] text-navy">
            Four quick steps
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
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
            . Release notes and version history are in the{" "}
            <a href={appInfo.releaseUrl} className="font-bold text-navy hover:underline">
              release manifest
            </a>
            .
          </p>
        </div>
      </section>
    </>
  );
}
