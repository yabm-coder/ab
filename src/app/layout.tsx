import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:5173"),
  title: {
    default: "CollabMatch — Vind merken die bij jou passen. Sluit betere deals.",
    template: "%s | CollabMatch",
  },
  description:
    "CollabMatch helpt Nederlandse creators om geschikte merken te ontdekken, persoonlijke pitches te maken en hun samenwerkingen overzichtelijk te beheren.",
  keywords: [
    "creators",
    "influencer marketing",
    "brand deals",
    "content creators Nederland",
    "UGC",
    "sponsoring",
  ],
  openGraph: {
    title: "CollabMatch — Vind merken die bij jou passen",
    description:
      "Ontdek passende merken, schrijf persoonlijke pitches met AI en beheer je samenwerkingen op één plek.",
    type: "website",
    locale: "nl_NL",
    siteName: "CollabMatch",
  },
  twitter: {
    card: "summary_large_image",
    title: "CollabMatch — Vind merken die bij jou passen",
    description:
      "Ontdek passende merken, schrijf persoonlijke pitches met AI en beheer je samenwerkingen op één plek.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="nl"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">{children}</body>
    </html>
  );
}
