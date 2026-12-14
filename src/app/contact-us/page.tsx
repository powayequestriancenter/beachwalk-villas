import type { Metadata } from "next";
import Link from "next/link";
import Hero from "@/components/Hero";
import { pageMetadata } from "@/lib/seo";
import ContactForm from "@/components/ContactForm";
import MapEmbed from "@/components/MapEmbed";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us",
  description:
    "Get in touch with Beachwalk Villas in Carlsbad, CA. Check villa availability, ask questions, or make a reservation inquiry. Call 760-720-1400 ext. 1.",
  path: "/contact-us/",
});

export default function ContactPage() {
  return (
    <>
    <Hero
      eyebrow="We're here to help"
      headline="Contact Us"
      subheadline="Reach out to check availability, ask a question, or book your beachfront escape."
      bgImage="/images/beachwalk-featured-images.jpg"
      size="medium"
    />

    <section className="section-pad bg-sand reveal">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Contact info sidebar */}
          <div className="lg:col-span-1 space-y-5">
            <div className="card p-7">
              <span className="eyebrow">Call us</span>{" "}
              <a
                href={site.phoneHref}
                className="block font-serif text-2xl text-navy hover:text-seafoam transition-colors mt-1 mb-1"
              >
                {site.phone}
              </a>
              <p className="text-sm text-brand-muted">We'd love to hear from you.</p>
            </div>

            <div className="card p-7">
              <h2 className="font-serif text-h3 mb-4">Get in touch</h2>
              <dl className="space-y-4 text-sm text-brand-muted">
                <div>
                  <dt className="font-semibold text-navy mb-0.5">Email</dt>
                  <dd>
                    <a href={site.emailHref} className="text-seafoam hover:underline">{site.email}</a>
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-navy mb-0.5">Address</dt>
                  <dd>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapsQuery)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-seafoam"
                    >
                      {site.address}
                    </a>{" "}
                    <span className="block text-brand-muted/80">Near Downtown Carlsbad</span>
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-navy mb-0.5">Check-In</dt>
                  <dd>4:00 PM</dd>
                </div>
                <div>
                  <dt className="font-semibold text-navy mb-0.5">Check-Out</dt>
                  <dd>11:00 AM</dd>
                </div>
              </dl>
            </div>

            <div className="card p-7">
              <h3 className="font-serif text-lg mb-3">Helpful links</h3>
              <ul className="space-y-2.5 text-sm">
                <li><Link href="/villas/" className="text-seafoam hover:underline">Browse all villas</Link></li>
                <li><Link href="/amenities/" className="text-seafoam hover:underline">Property amenities</Link></li>
                <li><Link href="/reservation-policies/" className="text-seafoam hover:underline">Reservation policies</Link></li>
                <li><Link href="/promotions/" className="text-seafoam hover:underline">Current promotions</Link></li>
              </ul>
            </div>
          </div>

          {/* Contact form */}
          <div className="lg:col-span-2">
            <ContactForm title="Send us a message" showVillaSelect={true} />
          </div>
        </div>
      </div>
    </section>

    {/* Rounded map embed */}
    <section className="bg-brand-surface pb-20 reveal">
      <div className="container-site">
        <div className="overflow-hidden rounded-card shadow-[var(--shadow-soft)] border border-brand-border">
          {/* Click-to-load: Google is not contacted until the visitor asks for the map. */}
          <MapEmbed
            src={`https://www.google.com/maps?q=${encodeURIComponent(site.mapsQuery)}&output=embed`}
            title="Map of Beachwalk Villas — 3100 Ocean St, Carlsbad, CA"
            openUrl={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapsQuery)}`}
          />
        </div>
      </div>
    </section>
    </>
  );
}
