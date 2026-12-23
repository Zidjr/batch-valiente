import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "@fontsource/space-grotesk/400.css";
import "@fontsource/inter/400.css";
import "./globals.css";
import { LocaleProvider } from "@/lib/i18n/LocaleContext";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { withBasePath } from "@/lib/basePath";

const obviously = localFont({
  src: "../../assets/fonts/obviously-demo/ObviouslyDemo-Black.otf",
  weight: "900",
  style: "normal",
  variable: "--font-obviously",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f6f1e7",
};

export const metadata: Metadata = {
  title: "Batch",
  description: "Batch — bespoke senior merch in Cairo",
  manifest: withBasePath("/site.webmanifest"),
  icons: {
    icon: [
      { url: withBasePath("/icon.svg"), type: "image/svg+xml" },
      { url: withBasePath("/favicon.ico"), sizes: "any" },
      { url: withBasePath("/favicon-32x32.png"), sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: withBasePath("/apple-touch-icon.png"), sizes: "180x180", type: "image/png" },
    ],
    other: [
      {
        rel: "icon",
        url: withBasePath("/android-chrome-192x192.png"),
        sizes: "192x192",
        type: "image/png",
      },
      {
        rel: "icon",
        url: withBasePath("/android-chrome-512x512.png"),
        sizes: "512x512",
        type: "image/png",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={obviously.variable}>
      <body className="font-sans antialiased bg-valiente-canvas text-valiente-signal min-h-screen flex flex-col uppercase pb-[calc(64px+env(safe-area-inset-bottom))] md:pb-0">
        <LocaleProvider>
          <SiteHeader />
          <div className="flex-1 flex flex-col">{children}</div>
          <SiteFooter />
          <MobileBottomNav />
        </LocaleProvider>
      </body>
    </html>
  );
}
