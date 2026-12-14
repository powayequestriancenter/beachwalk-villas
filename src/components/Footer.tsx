import Link from "next/link";
import { footerLinks, navLinks, sisterProperties, site } from "@/lib/site";

export default function Footer() {
  // Static export: the year is fixed at build time, as it was on the Astro site.
  const year = new Date().getFullYear();

  return (
    <footer className="bg-navy text-white/80">
      <div className="container-site py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8">
          {/* Brand */}
          <div className="md:col-span-4">
            {/* eslint-disable-next-line @next/next/no-img-element -- small static logo */}
            <img src="/images/footer-logo.png" alt="Beachwalk Villas" className="h-12 w-auto mb-5" loading="lazy" />
            <p className="text-sm leading-relaxed text-white/70 max-w-xs mb-5">
              Oceanfront vacation villas in Carlsbad, California — steps from the shore and near Downtown
              Carlsbad. Feel right at home.
            </p>
            <a href={site.phoneHref} className="font-serif text-2xl text-white hover:text-terracotta transition-colors">
              {site.phone}
            </a>
          </div>

          {/* Explore */}
          <div className="md:col-span-3">
            <h3 className="font-serif text-lg text-white mb-4">Explore</h3>
            <ul className="space-y-2.5 text-sm">
              {[...navLinks.slice(1), ...footerLinks].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-white/70 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Other properties */}
          <div className="md:col-span-3">
            <h3 className="font-serif text-lg text-white mb-4">Other Properties</h3>
            <ul className="space-y-2.5 text-sm">
              {sisterProperties.map((p) => (
                <li key={p.url}>
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/70 hover:text-white transition-colors"
                  >
                    {p.name}
                  </a>
                </li>
              ))}
              <li>
                <Link href="/#other-properties" className="text-terracotta hover:text-white transition-colors font-medium">
                  View all →
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-2">
            <h3 className="font-serif text-lg text-white mb-4">Contact</h3>
            <address className="not-italic text-sm space-y-2.5 text-white/70">
              <p>{site.location}</p>
              <p>
                <a href={site.emailHref} className="hover:text-white transition-colors">
                  {site.email}
                </a>
              </p>
              <p>
                <a href={site.phoneHref} className="hover:text-white transition-colors">
                  {site.phone}
                </a>
              </p>
            </address>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/50">
          <p>
            &copy; {year} {site.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
            <Link href="/reservation-policies/" className="hover:text-white/80 transition-colors">
              Booking Policies
            </Link>
            <Link href="/privacy-policy/" className="hover:text-white/80 transition-colors">
              Privacy Policy
            </Link>
            {/* Reopens the consent banner (handled in ConsentBanner via [data-consent-open]). */}
            <button type="button" data-consent-open className="hover:text-white/80 transition-colors cursor-pointer">
              Cookie Settings
            </button>
            <Link href="/sitemap/" className="hover:text-white/80 transition-colors">
              Site Map
            </Link>
            <p className="text-white/60">
              Website by{" "}
              <a
                href="https://GeekyCleanTechnology.com"
                rel="nofollow noopener"
                target="_blank"
                className="hover:text-white/80 transition-colors"
              >
                Geeky Clean Technology
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
