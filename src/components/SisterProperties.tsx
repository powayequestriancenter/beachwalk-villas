import { sisterProperties } from "@/lib/site";

export default function SisterProperties() {
  return (
    <section id="other-properties" className="section-pad bg-sand reveal scroll-mt-24">
      <div className="container-site">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="eyebrow">Our Family of Properties</span>
          <h2 className="section-heading mx-auto">Other Places to Stay</h2>
          <p className="section-subheading mx-auto mt-3">
            Beachwalk Villas is part of a small family of distinctive Southern California stays. Explore our sister
            properties for your next getaway.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sisterProperties.map((p) => (
            <a
              key={p.url}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="card group p-8 text-center flex flex-col items-center transition-shadow duration-300 hover:shadow-[var(--shadow-lift)]"
            >
              <span className="eyebrow mb-3">Sister Property</span>
              <h3 className="font-serif text-h3 mb-3 transition-colors group-hover:text-seafoam">{p.name}</h3>
              <p className="text-sm text-brand-muted leading-relaxed">{p.blurb}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-seafoam">
                Visit site
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
                  →
                </span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
