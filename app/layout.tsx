import type { Metadata } from "next";
import { Figtree, Source_Serif_4 } from "next/font/google";
import { business } from "@/lib/business";
import { isDemoMode } from "@/lib/env";
import "./globals.css";

// Next.js downloads the fonts at build time and serves them from this site.
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], variable: "--font-source-serif" });

export function generateMetadata(): Metadata {
  return {
    title: { default: `${business.name} | ${business.tagline}`, template: `%s | ${business.name}` },
    description: business.description,
    robots: isDemoMode() ? { index: false, follow: false } : undefined,
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${figtree.variable} ${sourceSerif.variable}`}>
      <body>
        {isDemoMode() && (
          <p className="bg-glacier px-4 py-1.5 text-center text-sm font-medium text-navy">
            Educational demonstration — use fictional details only.
          </p>
        )}
        {children}
      </body>
    </html>
  );
}
