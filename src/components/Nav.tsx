"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navLinks, site } from "@/lib/site";

export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  // Subtle nav style change on scroll.
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    let ticking = false;
    const update = () => {
      nav.classList.toggle("nav-scrolled", window.scrollY > 40);
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      ref={navRef}
      id="main-nav"
      className="w-full bg-sand/95 text-navy sticky top-0 z-50 border-b border-brand-border transition-all duration-300"
    >
      <div className="container-site flex items-center justify-between h-16 md:h-20">
        {/* Logo */}
        <Link href="/" className="flex-shrink-0 flex items-center gap-3" aria-label="Beachwalk Villas — home">
          {/* eslint-disable-next-line @next/next/no-img-element -- small logo with a CSS colour filter */}
          <img
            src="/images/logo.png"
            alt="Beachwalk Villas"
            className="h-9 md:h-11 w-auto"
            style={{
              filter:
                "brightness(0) saturate(100%) invert(16%) sepia(37%) saturate(3941%) hue-rotate(176deg) brightness(93%) contrast(95%)",
            }}
            loading="eager"
          />
        </Link>

        {/* Desktop nav links */}
        <ul className="hidden lg:flex items-center gap-7 xl:gap-9">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`text-sm font-medium tracking-wide transition-colors duration-150 ${
                  isActive(link.href) ? "text-seafoam" : "text-navy/80 hover:text-seafoam"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            <Link
              href="/#other-properties"
              className="text-sm font-medium tracking-wide text-navy/80 hover:text-seafoam transition-colors"
            >
              Other Properties
            </Link>
          </li>
        </ul>

        {/* Right: phone + Book Now */}
        <div className="hidden lg:flex items-center gap-5">
          <a
            href={site.phoneHref}
            className="text-sm font-semibold text-navy hover:text-seafoam transition-colors whitespace-nowrap"
          >
            {site.phone}
          </a>
          <Link href="/contact-us/" className="btn btn-coral !py-2.5 !px-6 text-sm">
            Book Now
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          className="lg:hidden flex flex-col gap-1.5 p-2"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="block w-6 h-0.5 bg-navy transition-all" />
          <span className="block w-6 h-0.5 bg-navy transition-all" />
          <span className="block w-6 h-0.5 bg-navy transition-all" />
        </button>
      </div>

      {/* Mobile menu */}
      <div id="mobile-menu" className={`${open ? "" : "hidden "}lg:hidden bg-sand border-t border-brand-border`}>
        {/* Close the menu when any link inside it is followed. */}
        <ul
          className="container-site py-4 flex flex-col gap-1"
          onClick={(e) => {
            if ((e.target as Element).closest("a")) setOpen(false);
          }}
        >
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`block py-2.5 text-sm font-medium tracking-wide ${
                  isActive(link.href) ? "text-seafoam" : "text-navy/80"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            <Link
              href="/#other-properties"
              className="block py-2.5 text-sm font-medium text-navy/80"
            >
              Other Properties
            </Link>
          </li>
          <li className="pt-3 mt-2 border-t border-brand-border flex flex-col gap-3">
            <a href={site.phoneHref} className="text-sm font-semibold text-navy">
              {site.phone}
            </a>
            <Link href="/contact-us/" className="btn btn-coral text-sm w-full">
              Book Now
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}
