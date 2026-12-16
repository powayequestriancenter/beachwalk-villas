import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import Script from "next/script";
import ConsentBanner from "@/components/ConsentBanner";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import Nav from "@/components/Nav";
import RevealObserver from "@/components/RevealObserver";
import { DEFAULT_DESCRIPTION, DEFAULT_OG_IMAGE, SITE_URL, lodgingBusinessLd } from "@/lib/seo";
import { site } from "@/lib/site";
import "@/styles/global.css";

// Self-hosted at build time by next/font (no request to Google Fonts from the browser).
const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Beachwalk Villas | Luxury Oceanfront Rentals in Carlsbad",
    template: `%s | ${site.name}`,
  },
  description: DEFAULT_DESCRIPTION,
  openGraph: { type: "website", siteName: site.name, images: [DEFAULT_OG_IMAGE] },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/images/logo.png" },
};

// Cloudflare Web Analytics beacon (cookieless). Optional: set NEXT_PUBLIC_CF_BEACON_TOKEN before building.
const cfBeaconToken = process.env.NEXT_PUBLIC_CF_BEACON_TOKEN;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable}`}>
      <body>
        <JsonLd data={lodgingBusinessLd} />
        <Nav />
        <main>{children}</main>
        <Footer />
        {/* Sets Consent Mode defaults and loads GTM/Clarity only after opt-in. */}
        <ConsentBanner />
        <RevealObserver />
        {cfBeaconToken && (
          <Script
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: cfBeaconToken })}
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
