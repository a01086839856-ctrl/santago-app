
"use client";

// SFR-010: Google Analytics 4 연동
// 담당: 강도현

import {
  useEffect,
  useState,
  useRef,
  useSyncExternalStore,
} from "react";

import { usePathname } from "next/navigation";
import Script from "next/script";

import {
  GA_MEASUREMENT_ID,
  isAnalyticsConfigured,
  getAnalyticsPage,
} from "@/lib/analytics";

const CONSENT_KEY = "santago-analytics-consent";
const CONSENT_EVENT = "santago-consent-change";

type Consent =
  | "unknown"
  | "granted"
  | "denied"
  | "loading";

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CONSENT_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CONSENT_EVENT, callback);
  };
}

function getConsent(): Consent {
  try {
    const saved = localStorage.getItem(CONSENT_KEY);

    if (saved === "granted") return "granted";
    if (saved === "denied") return "denied";
  } catch {
    return "denied";
  }

  return "unknown";
}

function getServerConsent(): Consent {
  return "loading";
}

function setAnalyticsDisabled(disabled: boolean) {
  const target =
    window as unknown as Record<string, unknown>;

  target[`ga-disable-${GA_MEASUREMENT_ID}`] =
    disabled;
}

export default function GoogleAnalytics() {
  const pathname = usePathname();

  const consent = useSyncExternalStore(
    subscribe,
    getConsent,
    getServerConsent
  );

  const [loaded, setLoaded] = useState(false);

  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    setAnalyticsDisabled(consent !== "granted");

    if (consent !== "granted") {
      lastPath.current = null;
    }
  }, [consent]);

  function updateConsent(
    value: "unknown" | "granted" | "denied"
  ) {
    const analyticsWindow =
      window as AnalyticsWindow;

    setAnalyticsDisabled(value !== "granted");

    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch {
      return;
    }

    analyticsWindow.gtag?.("consent", "update", {
      analytics_storage:
        value === "granted" ? "granted" : "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });

    if (value !== "granted") {
      lastPath.current = null;
    }

    window.dispatchEvent(new Event(CONSENT_EVENT));
  }

  function initializeAnalytics() {
    if (
      getConsent() !== "granted" ||
      !isAnalyticsConfigured()
    ) {
      return;
    }

    const analyticsWindow =
      window as AnalyticsWindow;

    setAnalyticsDisabled(false);

    analyticsWindow.dataLayer =
      analyticsWindow.dataLayer ?? [];

    if (!analyticsWindow.gtag) {
      analyticsWindow.gtag = function () {
        // eslint-disable-next-line prefer-rest-params
        analyticsWindow.dataLayer?.push(arguments);
      };

      analyticsWindow.gtag("js", new Date());
    }

    const page = getAnalyticsPage(pathname);

    analyticsWindow.gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });

    analyticsWindow.gtag(
      "config",
      GA_MEASUREMENT_ID,
      {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        page_location:
          `${window.location.origin}${page.path}`,
        page_title: page.title,
        page_referrer: "",
        debug_mode:
          process.env.NODE_ENV === "development",
      }
    );

    setLoaded(true);
  }

  useEffect(() => {
    if (
      !loaded ||
      consent !== "granted" ||
      !isAnalyticsConfigured()
    ) {
      return;
    }

    if (lastPath.current === pathname) return;

    const analyticsWindow =
      window as AnalyticsWindow;

    if (!analyticsWindow.gtag) return;

    const page = getAnalyticsPage(pathname);

    const pageInfo = {
      page_location:
        `${window.location.origin}${page.path}`,
      page_title: page.title,
      page_referrer: "",
    };

    analyticsWindow.gtag("set", pageInfo);

    analyticsWindow.gtag(
      "event",
      "page_view",
      pageInfo
    );

    if (page.event) {
      analyticsWindow.gtag(
        "event",
        page.event,
        pageInfo
      );
    }

    lastPath.current = pathname;
  }, [pathname, consent, loaded]);

  if (
    !isAnalyticsConfigured() ||
    consent === "loading"
  ) {
    return null;
  }

  return (
    <>
      {consent === "granted" && (
        <Script
          id="santago-google-analytics"
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
          onReady={initializeAnalytics}
        />
      )}

      {consent === "unknown" ? (
        <aside className="border-t border-gray-200 bg-gray-50 px-4 py-5">
          <div className="mx-auto max-w-3xl space-y-4">
            <h2 className="text-xl font-bold">
              서비스 이용 통계 수집
            </h2>

            <p className="text-lg text-gray-600">
              서비스 개선을 위해 Google Analytics를
              이용한 방문 및 이용 통계를 수집할 수
              있습니다. 동의하지 않아도 예약 서비스를
              이용할 수 있습니다.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => updateConsent("granted")}
                className="min-h-12 rounded-xl bg-green-700 px-4 text-lg font-bold text-white"
              >
                동의하기
              </button>

              <button
                type="button"
                onClick={() => updateConsent("denied")}
                className="min-h-12 rounded-xl border border-gray-300 bg-white px-4 text-lg font-bold"
              >
                동의하지 않기
              </button>
            </div>
          </div>
        </aside>
      ) : (
        <footer className="border-t border-gray-200 px-4 py-4 text-center">
          {consent === "granted" && (
            <button
              type="button"
              onClick={() => updateConsent("denied")}
              className="min-h-12 px-4 text-lg text-gray-600 underline"
            >
              이용 통계 수집 동의 철회
            </button>
          )}

          {consent === "denied" && (
            <button
              type="button"
              onClick={() => updateConsent("unknown")}
              className="min-h-12 px-4 text-lg text-gray-600 underline"
            >
              이용 통계 수집 설정
            </button>
          )}
        </footer>
      )}
    </>
  );
}
