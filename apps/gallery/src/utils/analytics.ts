import { DATABUDDY_CLIENT_ID } from "@/constants/site";

const EVENTS_URL = "https://basket.databuddy.cc/track";

type AnalyticsEvent =
  | { name: "page_viewed" }
  | {
      name:
        | "theme_command_copied"
        | "theme_demo_opened"
        | "theme_install_clicked";
      theme: string;
    };

/**
 * Counts an event in Databuddy. It sends the event and the page's path, with
 * no visitor or session ID, and stores nothing in the browser. Databuddy's own
 * script would keep a visitor ID in localStorage, so don't load it here without
 * asking for consent first.
 */
export function track({ name, ...properties }: AnalyticsEvent) {
  const optedOut =
    "globalPrivacyControl" in navigator && navigator.globalPrivacyControl;
  if (!DATABUDDY_CLIENT_ID || optedOut || navigator.webdriver) {
    return;
  }
  fetch(EVENTS_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      websiteId: DATABUDDY_CLIENT_ID,
      name,
      path: window.location.pathname,
      properties,
    }),
    credentials: "omit",
    keepalive: true,
    referrerPolicy: "origin",
  }).catch(() => {
    // Blocked or offline: the page works the same without it.
  });
}
