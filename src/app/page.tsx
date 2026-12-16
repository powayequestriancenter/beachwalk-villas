import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Hero from "@/components/Hero";
import SisterProperties from "@/components/SisterProperties";
import VillaCard from "@/components/VillaCard";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { getVillas } from "@/lib/villas";

// Photos live in public/images (resized variants are generated at build time).
const imgHeroBg = "/images/1-.jpg-and-use-for-home-page-too-under-villas-feel-right-.-1-1568x1045-1.jpg";
const imgInterior = "/images/DSC09431-1024x683.jpg";
const imgBalcony = "/images/sdbg/villa-5/06.jpg";
const imgStateBeach = "/images/Beachwalk-Villas-Beachside.jpg";
const imgVillage = "/images/carlsbad-sign-pic.jpg";
const imgFlower = "/images/activities-img-04.jpg";
const imgLego = "/images/activities-img-02.jpg";
const imgContactBg = "/images/sdbg/villa-6/03.jpg";

export const metadata: Metadata = pageMetadata({
  title: "Oceanfront Vacation Villas in Carlsbad, CA",
  description:
    "Beachwalk Villas — contemporary oceanfront vacation rentals in Carlsbad, California, steps from the shore and near Downtown Carlsbad. Welcome to our beachfront escape.",
  path: "/",
});

const featuredVillas = getVillas()
  .filter((v) => v.data.featured)
  .slice(0, 3);

const amenities = [
  { label: "Steps to the Shore", icon: "wave" },
  { label: "Sparkling Pool", icon: "pool" },
  { label: "Fully Equipped Kitchens", icon: "kitchen" },
  { label: "Free Parking", icon: "car" },
  { label: "Fast Wi-Fi", icon: "wifi" },
  { label: "Near Downtown Carlsbad", icon: "pin" },
];

const attractions = [
  {
    name: "Carlsbad State Beach",
    distance: "Steps away",
    image: imgStateBeach,
  },
  {
    name: "Carlsbad Village",
    distance: "5 min",
    image: imgVillage,
  },
  {
    name: "The Flower Fields",
    distance: "8 min",
    image: imgFlower,
  },
  {
    name: "LEGOLAND California",
    distance: "10 min",
    image: imgLego,
  },
];

export default function HomePage() {
  return (
    <>
    {/* Hero */}
    <Hero
      eyebrow="Carlsbad, California"
      headline="Welcome To Our Beachfront Escape"
      subheadline="Contemporary, elegantly decorated villas steps from the shore — feel right at home on the Southern California coast."
      ctaLabel="Explore Villas"
      ctaHref="/villas/"
      ctaSecondaryLabel="Book Now"
      ctaSecondaryHref="/contact-us/"
      bgImage={imgHeroBg}
      size="full"
    />

    {/* Welcome / Feel right at home */}
    <section className="section-pad bg-sand reveal">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <span className="eyebrow">Welcome to Beachwalk Villas</span>
            <h2 className="section-heading mb-5">Feel right at home, right on the coast</h2>
            <p className="text-brand-muted leading-relaxed mb-5">
              Tucked along the Carlsbad shoreline and just minutes from Downtown
              Carlsbad, Beachwalk Villas is a collection of contemporary,
              residential-style retreats — from sunny poolside studios to
              unobstructed oceanfront escapes.
            </p>
            <p className="text-brand-muted leading-relaxed mb-8">
              Every villa is thoughtfully decorated and fully equipped, so you can
              slip off your shoes, open the balcony doors, and let the sound of the
              Pacific do the rest.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/villas/" className="btn btn-primary">Explore Villas</Link>{" "}
              <Link href="/contact-us/" className="btn btn-outline">Book Now</Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Image
              src={imgInterior}
              alt="Sun-washed Beachwalk Villas interior"
              width={1024}
              height={683}
              sizes="(min-width: 1024px) 300px, 50vw"
              className="rounded-card w-full aspect-[3/4] object-cover shadow-[var(--shadow-soft)]"
              loading="lazy"
            />
            <Image
              src={imgBalcony}
              alt="Oceanfront balcony view"
              width={1568}
              height={1045}
              sizes="(min-width: 1024px) 300px, 50vw"
              className="rounded-card w-full aspect-[3/4] object-cover object-[72%_50%] shadow-[var(--shadow-soft)] mt-8"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>

    {/* Amenities strip */}
    <section className="bg-seafoam text-white reveal">
      <div className="container-site py-12 md:py-14">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-8 gap-x-4">
          {
            amenities.map((a) => (
              <div key={a.label} className="flex flex-col items-center text-center gap-3">
                <span className="flex items-center justify-center w-12 h-12 rounded-full bg-white/12">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24" aria-hidden="true">
                    {a.icon === "wave" && (
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2 13c2 0 2-1.5 4-1.5S8 13 10 13s2-1.5 4-1.5S16 13 18 13s2-1.5 4-1.5M2 18c2 0 2-1.5 4-1.5S8 18 10 18s2-1.5 4-1.5S16 18 18 18s2-1.5 4-1.5" />
                    )}
                    {a.icon === "pool" && (
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 18c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1M7 16V6a2 2 0 1 1 4 0M13 16V6a2 2 0 1 1 4 0M7 9h4m2 0h4" />
                    )}
                    {a.icon === "kitchen" && (
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v8m0 0a2 2 0 0 0 2-2V3M5 11v10M19 3c-1.5 0-3 2-3 5s1 4 3 4m0 0v9" />
                    )}
                    {a.icon === "car" && (
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v3m16-3v3M5 16l1.5-5A2 2 0 0 1 8.4 9.7h7.2a2 2 0 0 1 1.9 1.3L19 16M5 16h14M7 13h2m6 0h2M5 16a1.5 1.5 0 1 0 0 .01M19 16a1.5 1.5 0 1 0 0 .01" />
                    )}
                    {a.icon === "wifi" && (
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.5 9a14 14 0 0 1 19 0M6 12.5a9 9 0 0 1 12 0M9.5 16a4 4 0 0 1 5 0M12 19.5h.01" />
                    )}
                    {a.icon === "pin" && (
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
                    )}
                  </svg>
                </span>{" "}
                <span className="text-sm font-medium text-white/90">{a.label}</span>
              </div>
            ))
          }
        </div>
      </div>
    </section>

    {/* Featured villas */}
    <section className="section-pad bg-sand reveal">
      <div className="container-site">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-12">
          <div>
            <span className="eyebrow">Our Villas</span>
            <h2 className="section-heading">Featured stays by the sea</h2>
          </div>
          <Link href="/villas/" className="btn btn-outline self-start md:self-auto">View all 10 villas</Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {
            featuredVillas.map((villa) => (
              <VillaCard key={villa.id}
                name={villa.data.name}
                id={villa.id}
                category={villa.data.category}
                viewType={villa.data.viewType}
                image={villa.data.image}
                specs={villa.data.specs}
                tagline={villa.data.tagline}
              />
            ))
          }
        </div>
      </div>
    </section>

    {/* Carlsbad attractions teaser */}
    <section className="section-pad bg-brand-surface reveal">
      <div className="container-site">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="eyebrow">Explore Carlsbad</span>
          <h2 className="section-heading mx-auto">A coastal town with everything close by</h2>
          <p className="section-subheading mx-auto mt-3">
            Wide sandy beaches, the charm of Carlsbad Village, world-famous
            flower fields, and family favorites — all just minutes from your door.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {
            attractions.map((a) => (
              <Link key={a.name} href="/attractions/" className="group relative block overflow-hidden rounded-card aspect-[3/4] shadow-[var(--shadow-soft)]">
                <Image
                  src={a.image}
                  alt={a.name}
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 scrim" />
                <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                  <span className="badge badge-coral mb-2">{a.distance}</span>
                  <h3 className="font-serif text-lg leading-tight">{a.name}</h3>
                </div>
              </Link>
            ))
          }
        </div>

        <div className="text-center mt-10">
          <Link href="/attractions/" className="btn btn-outline">See all attractions</Link>
        </div>
      </div>
    </section>

    {/* Sister properties */}
    <SisterProperties />

    {/* Contact band with phone number */}
    <section className="relative overflow-hidden reveal">
      <Image
        src={imgContactBg}
        alt=""
        fill
        sizes="100vw"
        className="absolute inset-0 w-full h-full object-cover"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-navy/72"></div>
      <div className="relative container-site py-20 md:py-28 text-center text-white">
        <span className="eyebrow !text-terracotta">Ready when you are</span>
        <h2 className="font-serif text-h1 text-white mb-4 mt-2">Reserve your beachfront escape</h2>
        <p className="text-white/85 text-lg max-w-xl mx-auto mb-8">
          Check availability, ask a question, or book your stay. We'd love to help
          you plan the perfect Carlsbad getaway.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link href="/contact-us/" className="btn btn-coral">Book Now</Link>{" "}
          <a href={site.phoneHref} className="btn btn-white">
            Call {site.phone}
          </a>
        </div>
      </div>
    </section>
    </>
  );
}
