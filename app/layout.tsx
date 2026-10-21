import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import AppShell from "@/components/layout/AppShell";
import { LanguageProvider } from "@/lib/LanguageContext";

export const metadata: Metadata = {
  title: "NALARA | The Intellectual Sanctuary",
  description: "Belajar UTBK dengan cara berpikir, bukan menghafal.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "NALARA",
  },
  formatDetection: { telephone: false },
  icons: {
    icon: "/icons/icon-512x512.png",
    apple: "/icons/apple-touch-icon.png",
    shortcut: "/icons/icon-96x96.png",
  },
  openGraph: {
    type: "website",
    siteName: "NALARA",
    title: "NALARA — Persiapan UTBK",
    description: "Platform persiapan UTBK adaptif. Bukan hafal, tapi paham.",
  },
  twitter: {
    card: "summary",
    title: "NALARA",
    description: "Platform persiapan UTBK adaptif. Bukan hafal, tapi paham.",
  },
  other: {
    "application-name": "NALARA",
    "mobile-web-app-capable": "yes",
    "msapplication-TileColor": "#22C55E",
  },
};

export const viewport: Viewport = {
  themeColor: "#22C55E",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body suppressHydrationWarning className="font-sans antialiased">
        <ErrorBoundary>
          <LanguageProvider>
            <AuthProvider>
              <AppShell>
                {children}
              </AppShell>
            </AuthProvider>
          </LanguageProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
