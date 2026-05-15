// Anonymous visitor cookie used for cookie-consent + pageview analytics.
// No personal data — just a random ID stored locally for ~1 year.
const KEY = "useroath_visitor_id_v1";

export const getOrCreateVisitorId = (): string => {
  try {
    let v = localStorage.getItem(KEY);
    if (!v) {
      v = (crypto as any)?.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem(KEY, v);
      // Mirror as a cookie for parity with the cookie banner promise.
      try {
        document.cookie = `uo_vid=${v}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
      } catch {}
    }
    return v;
  } catch {
    return "anonymous";
  }
};