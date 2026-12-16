import type { Metadata } from "next";
import Hero from "@/components/Hero";
import VillaFilter, { type VillaSummary } from "@/components/VillaFilter";
import { pageMetadata } from "@/lib/seo";
import { getVillas } from "@/lib/villas";

export const metadata: Metadata = pageMetadata({
  title: "Our Villas",
  description:
    "Browse all 10 vacation villas at Beachwalk Villas in Carlsbad, CA — studios, one, two, and three-bedroom penthouse stays. Oceanfront, ocean view, and poolside.",
  path: "/villas/",
});

export default function VillasPage() {
  // Pass only what the cards need to the client component (not the full Markdown).
  const villas: VillaSummary[] = getVillas().map(({ id, data }) => ({
    id,
    data: {
      name: data.name,
      category: data.category,
      viewType: data.viewType,
      image: data.image,
      specs: data.specs,
      tagline: data.tagline,
    },
  }));

  return (
    <>
      <Hero
        eyebrow="Ten unique stays"
        headline="Our Villas"
        subheadline="Studios to a three-bedroom penthouse — each one steps from the Carlsbad shore."
        bgImage="/images/DSC09425-2048x1365.jpg"
        size="medium"
      />
      <VillaFilter villas={villas} />
    </>
  );
}
