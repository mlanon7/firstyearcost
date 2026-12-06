// Thin analytics wrapper. Routes events to either GA4 (gtag) or Plausible
// depending on which loader is present. No-ops if neither is loaded —
// safe to call from any component without environment checks.
//
// Wire by setting one of these env vars and adding the loader to app/layout.tsx:
//   NEXT_PUBLIC_GA_ID=G-XXXXXXX        (GA4)
//   NEXT_PUBLIC_PLAUSIBLE_DOMAIN=...   (Plausible)

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    plausible?: (event: string, opts?: { props?: Record<string, string | number | boolean> }) => void;
  }
}

export type CalcEvent =
  | 'calculator_started'
  | 'calculator_completed'
  | 'state_selected'
  | 'childcare_plan_selected'
  | 'feeding_plan_selected'
  | 'diaper_plan_selected'
  | 'gear_tier_selected'
  | 'copy_budget_clicked'
  | 'print_budget_clicked'
  | 'source_note_opened'
  | 'preset_applied'
  | 'newsletter_signup'
  | 'affiliate_click'
  | 'subsidy_estimator_run'
  | 'leave_state_viewed';

// Env vars pasted into a hosting dashboard (or piped in with `echo`) often
// carry a trailing newline. Interpolated raw into the inline init script, that
// newline lands inside a string literal and the whole script fails to parse —
// GA4 then receives nothing, silently. Trim, and refuse anything that is not a
// GA4 measurement ID so a bad value disables GA instead of breaking the page.
const GA4_ID_PATTERN = /^G-[A-Z0-9]+$/;

export function normalizeGaId(raw: string | undefined): string | null {
  const id = (raw ?? '').trim();
  return GA4_ID_PATTERN.test(id) ? id : null;
}

// Inline gtag bootstrap. The ID goes through JSON.stringify so it is always a
// valid JavaScript string literal, whatever the env var contained.
export function buildGaInitScript(gaId: string): string {
  return `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
gtag('consent', 'default', {
  analytics_storage: 'granted',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied'
});
gtag('config', ${JSON.stringify(gaId)}, { anonymize_ip: true });
`.trim();
}

export function track(event: CalcEvent, props?: Record<string, string | number | boolean>): void {
  if (typeof window === 'undefined') return;
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', event, props ?? {});
    }
    if (typeof window.plausible === 'function') {
      window.plausible(event, props ? { props } : undefined);
    }
  } catch {
    // Never let analytics break the UI.
  }
}
