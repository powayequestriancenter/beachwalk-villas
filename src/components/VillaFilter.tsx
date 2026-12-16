"use client";

import { useEffect, useMemo, useState } from "react";
import VillaCard from "./VillaCard";
import type { VillaData } from "@/lib/villas";

export interface VillaSummary {
  id: string;
  data: Pick<VillaData, "name" | "category" | "viewType" | "image" | "specs" | "tagline">;
}

type Category = VillaData["category"];
type FilterKey = "All" | Category;

// Old WordPress category URLs redirect to /villas/?category=<slug> (see public/_redirects).
const SLUG_TO_CATEGORY: Record<string, Category> = {
  studio: "Studio",
  "one-bedroom": "One Bedroom",
  "two-bedroom": "Two Bedroom",
  "three-bedroom-penthouse": "Three Bedroom Penthouse",
};
const CATEGORY_TO_SLUG = Object.fromEntries(Object.entries(SLUG_TO_CATEGORY).map(([s, c]) => [c, s])) as Record<
  Category,
  string
>;

export default function VillaFilter({ villas }: { villas: VillaSummary[] }) {
  const [filter, setFilter] = useState<FilterKey>("All");

  // Pre-select from ?category= (static export: read on the client after load).
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("category");
    const category = slug ? SLUG_TO_CATEGORY[slug] : undefined;
    // Syncing from the URL (external state) is what this effect is for.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (category) setFilter(category);
  }, []);

  const choose = (key: FilterKey) => {
    setFilter(key);
    // Keep the URL shareable without adding history entries.
    const url = new URL(window.location.href);
    if (key === "All") url.searchParams.delete("category");
    else url.searchParams.set("category", CATEGORY_TO_SLUG[key]);
    window.history.replaceState(window.history.state, "", url);
  };

  const categoriesWithCounts = useMemo(() => {
    const counts: Record<string, number> = { All: villas.length };
    for (const v of villas) counts[v.data.category] = (counts[v.data.category] || 0) + 1;
    const all: { key: FilterKey; label: string; count: number }[] = [
      { key: "All", label: "All Villas", count: counts.All },
      { key: "Studio", label: "Studios", count: counts["Studio"] },
      { key: "One Bedroom", label: "One Bedroom", count: counts["One Bedroom"] },
      { key: "Two Bedroom", label: "Two Bedroom", count: counts["Two Bedroom"] },
      { key: "Three Bedroom Penthouse", label: "Penthouses", count: counts["Three Bedroom Penthouse"] },
    ];
    return all.filter((c) => c.count > 0);
  }, [villas]);

  const filteredVillas = useMemo(
    () => (filter === "All" ? villas : villas.filter((v) => v.data.category === filter)),
    [filter, villas],
  );

  return (
    <div>
      {/* Filter bar */}
      <div className="bg-sand/95 border-b border-brand-border sticky top-16 md:top-20 z-40">
        <div className="container-site py-4 flex flex-wrap gap-2.5" role="group" aria-label="Filter villas by size">
          {categoriesWithCounts.map((c) => {
            const isActive = filter === c.key;
            return (
              <button
                key={c.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => choose(c.key)}
                className={`px-4 py-2 text-sm font-semibold rounded-full border transition-colors ${
                  isActive
                    ? "border-seafoam bg-seafoam text-white"
                    : "border-brand-border text-navy/80 hover:border-seafoam hover:text-seafoam"
                }`}
              >
                {c.label} ({c.count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Villas grid */}
      <section className="section-pad bg-sand reveal">
        <div className="container-site">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredVillas.map((villa) => (
              <VillaCard
                key={villa.id}
                id={villa.id}
                name={villa.data.name}
                category={villa.data.category}
                viewType={villa.data.viewType}
                image={villa.data.image}
                specs={villa.data.specs}
                tagline={villa.data.tagline}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
