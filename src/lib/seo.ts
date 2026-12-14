import type { Metadata } from "next";
import { site } from "./site";

export const SITE_URL = "https://beachwalkvillas.net";
export const DEFAULT_DESCRIPTION =
  "Beachwalk Villas — oceanfront vacation rentals in Carlsbad, CA, steps from the shore and near Downtown Carlsbad.";
export const DEFAULT_OG_IMAGE = "/images/beachwalk-featured-images.jpg";

interface PageSeo {
  /** Page title without the brand suffix ("Amenities"); omit for the default site title. */
  title?: string;
  description?: string;
  /** Path with trailing slash, e.g. "/amenities/". */
  path: string;
  /** Share image (public path); defaults to the site image. */
  image?: string;
}

/** Title, description, canonical, Open Graph and Twitter tags for one page (replaces astro-seo). */
export function pageMetadata({ title, description = DEFAULT_DESCRIPTION, path, image = DEFAULT_OG_IMAGE }: PageSeo): Metadata {
  const fullTitle = title ? `${title} | ${site.name}` : site.name;
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      type: "website",
      url: path,
      siteName: site.name,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [image] },
  };
}

/** Site-wide LodgingBusiness structured data (emitted on every page). */
export const lodgingBusinessLd = {
  "@context": "https://schema.org",
  "@type": "LodgingBusiness",
  name: site.name,
  address: {
    "@type": "PostalAddress",
    streetAddress: "3100 Ocean Street",
    addressLocality: site.addressParts.city,
    addressRegion: site.addressParts.region,
    postalCode: site.addressParts.postalCode,
    addressCountry: site.addressParts.country,
  },
  telephone: site.telephoneIntl,
  url: SITE_URL,
};
