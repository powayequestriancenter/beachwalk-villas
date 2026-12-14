import Hero from "@/components/Hero";
import { site } from "@/lib/site";

// Phase 1 placeholder — replaced by the real home page in Phase 2.
export default function HomePage() {
  return (
    <>
      <Hero
        eyebrow={site.location}
        headline={site.name}
        subheadline="Next.js rebuild in progress — layout shell preview."
        ctaLabel="View Villas"
        ctaSecondaryLabel="Contact Us"
        ctaSecondaryHref="/contact-us/"
      />
      <section className="section-pad bg-sand reveal">
        <div className="container-site text-center">
          <h2 className="section-heading mx-auto">Pages coming in Phase 2</h2>
        </div>
      </section>
    </>
  );
}
