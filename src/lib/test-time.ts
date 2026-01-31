import { NextRequest } from "next/server";

/**
 * When TEST_MODE=1, use x-test-now-ms header as current time for expiry logic.
 * Otherwise use real system time.
 */
export function getNowMs(request: NextRequest | null): number {
  if (process.env.TEST_MODE !== "1" || !request) return Date.now();
  const header = request.headers.get("x-test-now-ms");
  if (header == null) return Date.now();
  const ms = parseInt(header, 10);
  if (Number.isNaN(ms)) return Date.now();
  return ms;
}

/** For use in Server Components with headers() from next/headers */
export function getNowMsFromHeaders(headerValue: string | null): number {
  if (process.env.TEST_MODE !== "1" || headerValue == null) return Date.now();
  const ms = parseInt(headerValue, 10);
  if (Number.isNaN(ms)) return Date.now();
  return ms;
}
