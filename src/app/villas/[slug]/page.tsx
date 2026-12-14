import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ContactForm from "@/components/ContactForm";
import Gallery from "@/components/Gallery";
import JsonLd from "@/components/JsonLd";
import { SITE_URL, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { getVilla, getVillas } from "@/lib/villas";

type Params = { slug: string };

// Every villa page is generated at build time; unknown slugs are a 404.
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return getVillas().map((v) => ({ slug: v.id }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const villa = getVilla((await params).slug);
  if (!villa) return {};
  return pageMetadata({
    title: villa.data.name,
    description: villa.data.metaDescription,
    path: `/villas/${villa.id}/`,
    // Share the villa's own photo (the Astro site always used the site default).
    image: villa.data.image,
  });
}

/** "**Bold:** rest" → { bold: "Bold", rest: "rest" } (same parsing as the Astro page). */
function splitAmenity(a: string): { bold: string; rest: string } {
  const match = a.match(/^\*\*(.*?)\*\*(.*)/);
  let bold = match ? match[1].trim() : "";
  let rest = match ? match[2].trim() : a;
  if (bold.endsWith(":")) bold = bold.slice(0, -1).trim();
  if (rest.startsWith(":")) rest = rest.slice(1).trim();
  return { bold, rest };
}

export default async function VillaPage({ params }: { params: Promise<Params> }) {
  const villa = getVilla((await params).slug);
  if (!villa) notFound();

  const {
    name: title,
    category,
    viewType,
    image: thumbnailImage,
    galleryImages,
    specs: { bedrooms, bathrooms, maxGuests, sqft },
    layout,
    tagline,
    unitAmenities,
    metaDescription,
  } = villa.data;

  const typeLabel = `${viewType} ${category}`;
  const allImages = [thumbnailImage, ...galleryImages.filter((img) => img !== thumbnailImage)];

  const facts: { label: string; value: string }[] = [
    { label: "Type", value: typeLabel },
    { label: "Bedrooms", value: bedrooms === 0 ? "Studio" : String(bedrooms) },
    { label: "Bathrooms", value: String(bathrooms) },
  ];
  if (maxGuests) facts.push({ label: "Sleeps", value: `${maxGuests} guests` });
  if (sqft) facts.push({ label: "Size", value: `${sqft.toLocaleString("en-US")} sq ft` });
  if (layout) facts.push({ label: "Layout", value: layout });

  const chips = [
    bedrooms === 0 ? "Studio" : `${bedrooms} bed`,
    `${bathrooms} bath`,
    ...(maxGuests ? [`${maxGuests} guests`] : []),
    ...(sqft ? [`${sqft.toLocaleString("en-US")} sq ft`] : []),
  ];

  // Structured data for this rental unit + breadcrumb trail.
  // (Built on the Astro site too, but never output; it is now.)
  const villaUrl = `${SITE_URL}/villas/${villa.id}/`;
  const accommodationLd = {
    "@context": "https://schema.org",
    "@type": "Accommodation",
    name: title,
    description: tagline ?? metaDescription,
    url: villaUrl,
    image: allImages.map((img) => `${SITE_URL}${img}`),
    numberOfBedrooms: bedrooms,
    numberOfBathroomsTotal: bathrooms,
    ...(maxGuests ? { occupancy: { "@type": "QuantitativeValue", maxValue: maxGuests, unitText: "guests" } } : {}),
    ...(sqft ? { floorSize: { "@type": "QuantitativeValue", value: sqft, unitCode: "FTK" } } : {}),
    amenityFeature: unitAmenities.map((a) => {
      const { bold, rest } = splitAmenity(a);
      return { "@type": "LocationFeatureSpecification", name: bold ? `${bold}: ${rest}` : rest, value: true };
    }),
    containedInPlace: { "@type": "LodgingBusiness", name: site.name, url: SITE_URL },
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Villas", item: `${SITE_URL}/villas/` },
      { "@type": "ListItem", position: 3, name: title, item: villaUrl },
    ],
  };

  return (
    <>
      <JsonLd data={[accommodationLd, breadcrumbLd]} />

      {/* Breadcrumb */}
      <div className="bg-sand border-b border-brand-border">
        <nav aria-label="Breadcrumb" className="container-site py-3 text-sm text-brand-muted">
          <Link href="/" className="hover:text-seafoam">
            Home
          </Link>
          {" "}
          <span className="mx-2">/</span>{" "}
          <Link href="/villas/" className="hover:text-seafoam">
            Villas
          </Link>
          {" "}
          <span className="mx-2">/</span>{" "}
          <span className="text-navy font-medium" aria-current="page">
            {title}
          </span>
        </nav>
      </div>

      <section className="section-pad bg-sand reveal !pt-12">
        <div className="container-site">
          {/* Title block */}
          <div className="mb-8 max-w-3xl">
            <span className="eyebrow">{typeLabel}</span>
            <h1 className="font-serif text-h1 mt-2 mb-3">{title}</h1>
            {tagline && <p className="text-lg text-brand-muted">{tagline}</p>}
            <div className="flex flex-wrap gap-2 mt-5">
              {chips.map((c) => (
                <span key={c} className="chip">
                  {c}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-12">
            {/* Gallery + body */}
            <div className="lg:col-span-2">
              <Gallery images={allImages} title={title} />

              <div className="prose-coastal mt-10" dangerouslySetInnerHTML={{ __html: villa.html }} />

              {unitAmenities.length > 0 && (
                <div className="mt-10 pt-8 border-t border-brand-border">
                  <h2 className="font-serif text-h3 mb-5">Villa Features</h2>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                    {unitAmenities.map((a) => {
                      const { bold, rest } = splitAmenity(a);
                      return (
                        <li key={a} className="flex items-start gap-3 text-navy">
                          <span className="flex items-center justify-center w-7 h-7 rounded-full bg-seafoam/10 flex-shrink-0 mt-0.5">
                            <svg className="w-4 h-4 text-seafoam" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                              <path
                                fillRule="evenodd"
                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </span>
                          <span className="text-sm">
                            {bold ? <strong className="font-semibold">{bold}:</strong> : ""}
                            {bold ? " " : ""}
                            {rest}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>

            {/* Sticky inquiry sidebar */}
            <aside className="lg:col-span-1">
              <div className="lg:sticky lg:top-28 space-y-5">
                <div className="card p-7">
                  <h2 className="font-serif text-h3 mb-1">Plan your stay</h2>
                  <p className="text-sm text-brand-muted mb-5">
                    {typeLabel} · {site.location}
                  </p>

                  <dl className="space-y-3 text-sm border-t border-brand-border pt-5">
                    {facts.map((f) => (
                      <div key={f.label} className="flex justify-between gap-4">
                        <dt className="text-brand-muted">{f.label}</dt>
                        <dd className="font-semibold text-navy text-right">{f.value}</dd>
                      </div>
                    ))}
                  </dl>

                  <a href="#inquire" className="btn btn-coral w-full mt-6">
                    Book Now
                  </a>{" "}
                  <a href={site.phoneHref} className="btn btn-outline w-full mt-3">
                    Call {site.phone}
                  </a>
                </div>

                <div className="card p-7">
                  <h3 className="font-serif text-lg mb-3">Good to know</h3>
                  <ul className="space-y-2.5 text-sm">
                    <li>
                      <Link href="/amenities/" className="text-seafoam hover:underline">
                        Property amenities
                      </Link>
                    </li>
                    <li>
                      <Link href="/reservation-policies/" className="text-seafoam hover:underline">
                        Reservation &amp; booking policies
                      </Link>
                    </li>
                    <li>
                      <Link href="/attractions/" className="text-seafoam hover:underline">
                        Things to do in Carlsbad
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Inquiry */}
      <section id="inquire" className="section-pad bg-brand-surface reveal scroll-mt-24">
        <div className="container-site max-w-2xl">
          <div className="text-center mb-8">
            <span className="eyebrow">Make it yours</span>
            <h2 className="section-heading mx-auto">Inquire about {title}</h2>
          </div>
          <ContactForm title={`Inquire about ${title}`} preselectVilla={title} />
        </div>
      </section>

      <div className="bg-sand border-t border-brand-border py-6">
        <div className="container-site">
          <Link href="/villas/" className="text-seafoam font-semibold hover:underline text-sm">
            ← Back to all villas
          </Link>
        </div>
      </div>
    </>
  );
}
