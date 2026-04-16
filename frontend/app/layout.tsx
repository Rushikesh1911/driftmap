import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Geist_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://driftmap.dev"),
  title: {
    default: "DriftMap — Detect API Spec Drift Before Customers Do",
    template: "%s | DriftMap",
  },
  description:
    "DriftMap continuously compares your live API responses against your OpenAPI spec, detects every category of drift, and alerts your team before customers feel the pain.",
  keywords: ["API drift", "OpenAPI", "API monitoring", "spec validation", "API documentation"],
  icons: {
    icon: "/driftmap-logo.svg",
    shortcut: "/driftmap-logo.svg",
    apple: "/driftmap-logo.svg",
  },
  openGraph: {
    title: "DriftMap — Detect API Spec Drift Before Customers Do",
    description: "Your API says one thing. Your docs say another. DriftMap finds the gap — automatically.",
    type: "website",
    url: "https://driftmap.dev",
    siteName: "DriftMap",
  },
  twitter: {
    card: "summary_large_image",
    title: "DriftMap — Detect API Spec Drift",
    description: "Your API says one thing. Your docs say another. DriftMap finds the gap — automatically.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${geistMono.variable}`}>
      <body className="antialiased min-h-screen">
        <div className="noise-overlay" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
