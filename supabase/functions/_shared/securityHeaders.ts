/**
 * Security headers for Edge Function responses.
 *
 * - For HTML pages served to visitors (serve-page), use `pageSecurityHeaders`.
 * - CSP is built per-page because tracking IDs vary.
 */

export const baseSecurityHeaders: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-XSS-Protection": "1; mode=block",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
};

/**
 * Build security headers for a published page response.
 * Uses SAMEORIGIN so the editor preview iframe still works.
 */
export function getPageSecurityHeaders(seo?: {
  facebookPixelId?: string;
  googleAnalyticsId?: string;
  gtmId?: string;
}): Record<string, string> {
  // Build CSP dynamically based on which tracking scripts the page uses
  const scriptSrc = ["'self'", "'unsafe-inline'"];
  const connectSrc = ["'self'", "https://*.supabase.co"];

  if (seo?.googleAnalyticsId || seo?.gtmId) {
    scriptSrc.push("https://www.googletagmanager.com");
    connectSrc.push("https://www.google-analytics.com");
  }
  if (seo?.facebookPixelId) {
    scriptSrc.push("https://connect.facebook.net");
    connectSrc.push("https://www.facebook.com");
  }

  const csp = [
    `default-src 'self'`,
    `script-src ${scriptSrc.join(" ")}`,
    `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`,
    `img-src 'self' data: https: blob:`,
    `font-src 'self' https://fonts.gstatic.com`,
    `connect-src ${connectSrc.join(" ")}`,
    `frame-ancestors 'self'`,
  ].join("; ");

  return {
    ...baseSecurityHeaders,
    "X-Frame-Options": "SAMEORIGIN",
    "Content-Security-Policy": csp,
  };
}
