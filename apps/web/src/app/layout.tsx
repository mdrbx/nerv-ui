import type { Metadata, Viewport } from "next";
import Script from "next/script";
import {
  Archivo,
  Barlow_Condensed,
  Courier_Prime,
  Geist,
  Geist_Mono,
  League_Gothic,
  Newsreader,
  Share_Tech_Mono,
  Shippori_Mincho_B1,
} from "next/font/google";
import { getNervThemeInitScript } from "@mdrbx/nerv-ui/server";
import "@xyflow/react/dist/style.css";
import "@mdrbx/nerv-ui/styles.css";
import "./web.css";
import { SiteChrome } from "../components/SiteChrome";

const SITE_URL = "https://mdrbx.github.io/nerv-ui";

const shipporiMincho = Shippori_Mincho_B1({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--nerv-font-mincho-src",
  display: "swap",
});

const leagueGothic = League_Gothic({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--nerv-font-display-src",
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--nerv-font-telop-src",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  variable: "--nerv-font-serif-src",
  display: "swap",
});

const shareTechMono = Share_Tech_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--nerv-font-mono-src",
  display: "swap",
});

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--nerv-font-wide-src",
  display: "swap",
});

const courierPrime = Courier_Prime({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--nerv-font-type-src",
  display: "swap",
});

const geist = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--nerv-font-geist-src",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--nerv-font-geist-mono-src",
  display: "swap",
});

export const fontVariableClasses = [
  shipporiMincho.variable,
  leagueGothic.variable,
  barlowCondensed.variable,
  newsreader.variable,
  shareTechMono.variable,
  archivo.variable,
  courierPrime.variable,
  geist.variable,
  geistMono.variable,
].join(" ");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "NERV-UI v2.0 — Multi-Theme FUI & Command Room Design System",
    template: "%s · NERV-UI v2.0",
  },
  description:
    "Multi-theme, zero-Tailwind React FUI & telemetry design system in 5 visual worlds (Original, Modern, Mono, Wille, Blueprint) with Base UI primitives, unified clock, Web Audio SFX, Three.js 3D terrain, React Flow topology, and WebGPU/WebGL2 post-processing.",
  keywords: [
    "NERV-UI",
    "Evangelion UI",
    "React FUI",
    "HUD design system",
    "Base UI",
    "shadcn registry",
    "telemetry charts",
    "WebGPU bloom",
    "command room UI",
  ],
  authors: [{ name: "mdrbx", url: "https://github.com/mdrbx" }],
  icons: {
    icon: [
      { url: "./icon.svg", type: "image/svg+xml" },
    ],
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "NERV-UI v2.0",
    title: "NERV-UI v2.0 — One System. Five Worlds.",
    description:
      "80+ accessible React FUI, telemetry, oscilloscope, 3D terrain, and crisis command components in 5 visual worlds. Zero Tailwind, zero Framer Motion, shadcn CLI ready.",
    images: [
      {
        url: `${SITE_URL}/social-preview.png`,
        width: 1200,
        height: 630,
        alt: "NERV-UI v2.0 Multi-Theme FUI & Command Room Design System",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NERV-UI v2.0 — Multi-Theme FUI & Command Room Design System",
    description:
      "Zero-Tailwind React FUI design system in 5 worlds (Original, Modern, Mono, Wille, Blueprint) with Base UI, Web Audio SFX, Three.js, React Flow, and WebGPU post-processing.",
    images: [`${SITE_URL}/social-preview.png`],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#050507" },
    { media: "(prefers-color-scheme: light)", color: "#f5f1e6" },
  ],
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareSourceCode",
  name: "@mdrbx/nerv-ui",
  version: "2.0.0",
  codeRepository: "https://github.com/mdrbx/nerv-ui",
  programmingLanguage: ["TypeScript", "React", "CSS", "WGSL", "GLSL"],
  license: "https://opensource.org/licenses/MIT",
  url: SITE_URL,
  description:
    "Multi-theme, zero-Tailwind React FUI & command-room design system with 5 themes, unified clock, procedural Web Audio SFX, Three.js 3D terrain, React Flow topology, and WebGPU/WebGL2 post-processing.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={fontVariableClasses} suppressHydrationWarning>
      <body>
        <Script id="nerv-theme-init" strategy="beforeInteractive">
          {getNervThemeInitScript({ storageKey: "nerv-v2", defaultTheme: "original" })}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
