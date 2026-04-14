// Simple client-side rate limiter using localStorage
interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const getKey = (action: string) => `rate_limit_${action}`;

export function checkRateLimit(
  action: string,
  maxAttempts: number,
  windowMs: number
): { allowed: boolean; remainingMs: number } {
  const key = getKey(action);
  const now = Date.now();
  const raw = localStorage.getItem(key);

  if (raw) {
    const entry: RateLimitEntry = JSON.parse(raw);
    if (now < entry.resetAt) {
      if (entry.count >= maxAttempts) {
        return { allowed: false, remainingMs: entry.resetAt - now };
      }
      entry.count++;
      localStorage.setItem(key, JSON.stringify(entry));
      return { allowed: true, remainingMs: 0 };
    }
  }

  // Reset window
  const entry: RateLimitEntry = { count: 1, resetAt: now + windowMs };
  localStorage.setItem(key, JSON.stringify(entry));
  return { allowed: true, remainingMs: 0 };
}

export function formatRemainingTime(ms: number): string {
  const seconds = Math.ceil(ms / 1000);
  if (seconds < 60) return `${seconds} seconds`;
  const minutes = Math.ceil(seconds / 60);
  return `${minutes} minute${minutes > 1 ? "s" : ""}`;
}
