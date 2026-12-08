"use client";

import { useEffect, useState } from "react";

import Image from "next/image";
import Link from "next/link";
import { Check, Copy, Download, Lock, Settings2, ShieldCheck, Smartphone } from "lucide-react";
import { visibleReleaseNote, type Company } from "../lib/company";
import type { DownloadApp } from "../lib/download-apps";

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

export default function AppDownloadClient({
  company,
  apps,
  liveDataUnavailable = false,
}: {
  company: Company;
  apps: DownloadApp[];
  liveDataUnavailable?: boolean;
}) {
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

            {liveDataUnavailable ? (
              <p
                role="status"
                className="mb-6 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold leading-5 text-amber-900"
              >
                <ShieldCheck size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  Live release data could not be loaded. Showing the last known published builds —
                  version, size and links may be slightly out of date.
                </span>
              </p>
            ) : null}

            <div className="grid gap-6 md:grid-cols-3">
              {apps.map((app) => {
                return (
                  <div
                    key={app.key}
                    className="flex flex-col rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:border-navy/40"
                  >
                    <div className="mb-3 flex items-center gap-3">
                      <Image
                        src={app.iconSrc}
                        alt={`${app.name} app icon`}
                        width={40}
                        height={40}
                        className="h-10 w-10 shrink-0 rounded-xl border border-line object-cover shadow-sm"
                      />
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
                      {!app.available ? (
                        <div className="flex flex-wrap items-center gap-2" aria-live="polite">
                          <span className="inline-flex h-10 items-center rounded-full border border-line bg-mist px-4 text-xs font-bold text-muted">
                            Build {app.versionCode} pending
                          </span>
                          <span className="text-xs font-semibold text-muted">
                            Not available yet
                          </span>
                        </div>
                      ) : session.checked && session.signedIn ? (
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
                      <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-5 text-slate-400">
                        <span>
                          Last published:{" "}
                          <time dateTime={app.updatedAt} className="font-semibold text-slate-500">
                            {formatReleaseDateUtc(app.updatedAt)}
                          </time>
                        </span>
                        {app.updateChannel ? (
                          <span
                            className={
                              app.updateChannel === "ota"
                                ? "inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-sky-700"
                                : "inline-flex items-center rounded-full border border-line bg-mist px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-ink"
                            }
                            title={
                              app.updateChannel === "ota"
                                ? "Delivered over the air: the same version reloads with the fix, no reinstall"
                                : "Published as a new signed APK: install the new build to update"
                            }
                          >
                            {app.updateChannel === "ota" ? "OTA update" : "APK release"}
                          </span>
                        ) : null}
                        {visibleReleaseNote(app.notes) ? (
                          <span className="text-slate-500">· {visibleReleaseNote(app.notes)}</span>
                        ) : null}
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
