/**
 * Font metadata & Google Fonts helper for Vite, Remix, Astro, and plain React apps.
 * Next.js apps can bind next/font/google variables directly to NERV_FONT_CSS_VARS.
 */
export const NERV_FONT_CSS_VARS = {
  mincho: "--nerv-font-mincho-src",
  display: "--nerv-font-display-src",
  telop: "--nerv-font-telop-src",
  serif: "--nerv-font-serif-src",
  mono: "--nerv-font-mono-src",
  wide: "--nerv-font-wide-src",
  type: "--nerv-font-type-src",
  geist: "--nerv-font-geist-src",
  geistMono: "--nerv-font-geist-mono-src",
} as const;

export const NERV_GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?" +
  [
    "family=Archivo:wght@500;700",
    "family=Barlow+Condensed:wght@500;600;700",
    "family=Courier+Prime:wght@400;700",
    "family=Geist+Mono:wght@400;500;600;700",
    "family=Geist:wght@400;500;600;700",
    "family=League+Gothic",
    "family=Newsreader:ital,wght@0,400;0,600;1,400",
    "family=Share+Tech+Mono",
    "family=Shippori+Mincho+B1:wght@700;800",
    "display=swap",
  ].join("&");
