import { site } from "@/lib/site";

// Phase 0 placeholder — replaced by the real home page in Phase 2.
export default function HomePage() {
  return (
    <section className="section-pad bg-sand">
      <div className="container-site text-center">
        <span className="eyebrow">{site.location}</span>
        <h1 className="font-serif text-h1 mt-2">{site.name}</h1>
        <p className="mt-4 text-brand-muted">Next.js rebuild in progress.</p>
      </div>
    </section>
  );
}
