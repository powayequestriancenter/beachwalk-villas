import Image from "next/image";
import Link from "next/link";
import type { VillaData } from "@/lib/villas";

interface VillaCardProps {
  id: string;
  name: string;
  category: VillaData["category"];
  viewType: string;
  image: string;
  specs: VillaData["specs"];
  tagline?: string;
  eager?: boolean;
}

export default function VillaCard({ id, name, category, viewType, image, specs, tagline, eager = false }: VillaCardProps) {
  const badgeStyle = viewType === "Ocean Front" ? "badge-ocean" : "badge-coral";
  const chips = [category === "Studio" ? "Studio" : `${specs.bedrooms} bed`, `${specs.bathrooms} bath`];
  if (specs.maxGuests) chips.push(`${specs.maxGuests} guests`);
  if (specs.sqft) chips.push(`${specs.sqft.toLocaleString("en-US")} sq ft`);
  const href = `/villas/${id}/`;

  return (
    <article className="villa-card-reveal card group flex flex-col h-full transition-shadow duration-300 hover:shadow-[var(--shadow-lift)]">
      {/* Large photo */}
      <Link href={href} className="relative block overflow-hidden aspect-[4/3]" aria-label={`View ${name}`}>
        <Image
          src={image}
          alt={name}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          loading={eager ? "eager" : "lazy"}
        />
        <span className={`badge absolute top-4 left-4 ${badgeStyle}`}>{viewType}</span>
      </Link>

      {/* Text content */}
      <div className="p-6 flex flex-col flex-1">
        <div className="mb-4">
          <Link href={href} className="hover:text-seafoam transition-colors block group-hover:text-seafoam">
            <h3 className="font-serif text-h3 text-navy">{name}</h3>
          </Link>
          {tagline && <p className="text-sm text-brand-muted mt-2 leading-relaxed line-clamp-2">{tagline}</p>}
        </div>

        {/* Quick facts (chips) */}
        <div className="flex flex-wrap gap-2 mb-6">
          {chips.map((c) => (
            <span key={c} className="chip">
              {c}
            </span>
          ))}
        </div>

        {/* Actions */}
        <div className="mt-auto flex gap-3">
          <Link href={href} className="btn btn-primary flex-1 !py-2.5 text-sm justify-center">
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}
