"use client";

// Cookie / analytics consent banner. Mounted once from the root layout.
//
// Behaviour (see src/lib/consent.ts for the pure logic and tests):
//  - Google Consent Mode v2 defaults are all "denied" before anything else.
//  - Google Tag Manager (GA4) and Microsoft Clarity are NOT loaded until the
//    visitor accepts analytics ("basic" consent mode — no cookieless pings).
//  - "Accept" and "Reject" are identical in size and style on purpose.
//  - A Global Privacy Control signal is honored as a rejection, silently.
//  - The choice is kept in localStorage for 12 months; the footer's
//    "Cookie Settings" button (any element with [data-consent-open]) reopens it.
//  - Never add a GTM <noscript> iframe or a direct tracking <script>: either bypasses consent.

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CONSENT_STORAGE_KEY,
  cookieDomainCandidates,
  hasGlobalPrivacyControl,
  isAnalyticsCookie,
  makeConsent,
  parseConsent,
  toGoogleConsent,
  type ConsentChoice,
} from "@/lib/consent";
import { site } from "@/lib/site";

type ClarityFn = ((...a: unknown[]) => void) & { q?: unknown[] };
type AnalyticsWindow = Window & { dataLayer?: unknown[]; clarity?: ClarityFn };

// --- storage (wrapped: Safari private mode / blocked storage can throw) ---
function readStored(): ConsentChoice | null {
  try {
    return parseConsent(localStorage.getItem(CONSENT_STORAGE_KEY));
  } catch {
    return null;
  }
}
function writeStored(choice: ConsentChoice): void {
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(choice));
  } catch {
    /* choice still applies for this page view */
  }
}

// --- Google Consent Mode v2 ---
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- signature documents usage; body pushes `arguments`
function gtag(..._args: unknown[]): void {
  const w = window as AnalyticsWindow;
  w.dataLayer = w.dataLayer || [];
  // Google's tag expects the `arguments` object itself, not an array.
  // eslint-disable-next-line prefer-rest-params
  w.dataLayer.push(arguments);
}

let gtmLoaded = false;
function loadGtm(): void {
  if (gtmLoaded || !site.gtmId) return;
  gtmLoaded = true;
  const w = window as AnalyticsWindow;
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(site.gtmId)}`;
  document.head.appendChild(s);
}

let clarityLoaded = false;
function loadClarity(): void {
  if (clarityLoaded || !site.clarityId) return;
  clarityLoaded = true;
  // Microsoft's standard Clarity bootstrap, run only after opt-in.
  const c = window as AnalyticsWindow;
  c.clarity =
    c.clarity ||
    function (...a: unknown[]) {
      (c.clarity!.q = c.clarity!.q || []).push(a);
    };
  const t = document.createElement("script");
  t.async = true;
  t.src = `https://www.clarity.ms/tag/${encodeURIComponent(site.clarityId)}`;
  document.head.appendChild(t);
}

function deleteAnalyticsCookies(): void {
  const names = document.cookie
    .split(";")
    .map((c) => c.split("=")[0].trim())
    .filter(isAnalyticsCookie);
  const hosts = cookieDomainCandidates(location.hostname);
  for (const name of names) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
    for (const host of hosts) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${host}`;
    }
  }
}

function apply(choice: ConsentChoice | null): void {
  gtag("consent", "update", toGoogleConsent(choice));
  if (choice?.analytics) {
    loadGtm();
    loadClarity();
  } else {
    deleteAnalyticsCookies();
  }
}

// Runs once per page load (guards against React StrictMode's double effects in dev).
let initialized = false;

export default function ConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const show = useCallback((opts: { expanded: boolean; focus: boolean }) => {
    setAnalytics(readStored()?.analytics ?? false);
    setExpanded(opts.expanded);
    setVisible(true);
    if (opts.focus) requestAnimationFrame(() => titleRef.current?.focus());
  }, []);

  useEffect(() => {
    if (!initialized) {
      initialized = true;
      // Defaults first — before any Google script can exist on the page.
      const stored = readStored();
      gtag("consent", "default", toGoogleConsent(stored));
      if (stored?.analytics) {
        loadGtm();
        loadClarity();
      }
      // First visit.
      if (!stored) {
        if (hasGlobalPrivacyControl(navigator as Navigator & { globalPrivacyControl?: boolean })) {
          // Honor the opt-out signal without nagging; the footer link still lets
          // the visitor opt in deliberately.
          const choice = makeConsent(false, "gpc");
          writeStored(choice);
          apply(choice);
        } else {
          // Syncing from localStorage (an external store) is what this effect is for.
          // eslint-disable-next-line react-hooks/set-state-in-effect
          show({ expanded: false, focus: false });
        }
      }
    }

    // Footer "Cookie Settings" (or any [data-consent-open]) reopens the panel.
    const onClick = (e: MouseEvent) => {
      const trigger = (e.target as Element | null)?.closest("[data-consent-open]");
      if (!trigger) return;
      e.preventDefault();
      show({ expanded: true, focus: true });
    };
    // Escape dismisses the panel once a choice already exists.
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && readStored()) setVisible(false);
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [show]);

  const decide = (allowAnalytics: boolean) => {
    const choice = makeConsent(allowAnalytics, "user");
    writeStored(choice);
    apply(choice);
    setVisible(false);
  };

  return (
    <div
      id="consent-banner"
      role="dialog"
      aria-labelledby="consent-title"
      aria-describedby="consent-desc"
      hidden={!visible}
      className="fixed inset-x-3 bottom-3 z-[100] sm:inset-x-auto sm:left-4 sm:bottom-4 sm:max-w-md rounded-card border border-brand-border bg-white p-5 text-navy shadow-[var(--shadow-lift)]"
    >
      <h2 id="consent-title" ref={titleRef} tabIndex={-1} className="font-serif text-lg text-navy">
        Your privacy choices
      </h2>
      <p id="consent-desc" className="mt-2 text-sm leading-relaxed text-brand-muted">
        We use essential storage to run this site. With your permission we also use Google Analytics and
        Microsoft Clarity to see which pages guests find useful and how the site is used. Choose
        &quot;Accept&quot; to allow analytics or &quot;Reject&quot; to decline. We never use advertising
        cookies. See our{" "}
        <Link href="/privacy-policy/" className="underline text-seafoam">
          Privacy Policy
        </Link>
        .
      </p>

      <div id="consent-details" hidden={!expanded} className="mt-4 space-y-3 border-t border-brand-border pt-4 text-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-semibold text-navy">Strictly necessary</p>
            <p className="text-brand-muted">Remembers this choice. Always on.</p>
          </div>
          <span className="shrink-0 text-xs font-semibold uppercase tracking-wide text-brand-muted">Always on</span>
        </div>
        <label className="flex cursor-pointer items-start justify-between gap-4">
          <span>
            <span className="block font-semibold text-navy">Analytics</span>
            <span className="block text-brand-muted">
              Google Analytics 4 (usage statistics) and Microsoft Clarity (anonymized session recordings and
              heatmaps).
            </span>
          </span>
          <input
            id="consent-analytics"
            type="checkbox"
            checked={analytics}
            onChange={(e) => setAnalytics(e.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 rounded border-brand-border accent-seafoam"
          />
        </label>
        <button type="button" id="consent-save" className="btn btn-primary w-full justify-center" onClick={() => decide(analytics)}>
          Save my choices
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <button type="button" id="consent-reject" className="btn btn-primary justify-center" onClick={() => decide(false)}>
          Reject
        </button>
        <button type="button" id="consent-accept" className="btn btn-primary justify-center" onClick={() => decide(true)}>
          Accept
        </button>
      </div>
      <button
        type="button"
        id="consent-customize"
        aria-expanded={expanded}
        aria-controls="consent-details"
        className="mt-3 text-sm underline text-seafoam"
        onClick={() => setExpanded((x) => !x)}
      >
        {expanded ? "Hide options" : "Customize"}
      </button>
    </div>
  );
}
