import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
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
  metadataBase: new URL("https://beachwalkvillas.net"),
  title: {
    default: "Beachwalk Villas | Luxury Oceanfront Rentals in Carlsbad",
    template: `%s | ${site.name}`,
  },
  description:
    "Beachwalk Villas — oceanfront vacation rentals in Carlsbad, CA, steps from the shore and near Downtown Carlsbad.",
  icons: { icon: "/images/logo.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable}`}>
      <body>
        {/* Phase 1 adds Nav, Footer, ConsentBanner and the scroll-reveal observer here. */}
        <main>{children}</main>
      </body>
    </html>
  );
}
