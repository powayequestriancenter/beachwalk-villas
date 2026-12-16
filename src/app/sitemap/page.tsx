import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { bedroomCategory, categoryLabels, footerLinks, navLinks } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { getVillas } from "@/lib/villas";

export const metadata: Metadata = pageMetadata({
  title: "Site Map",
  description:
    "Site map for Beachwalk Villas in Carlsbad, CA — every page, villa, and policy in one place.",
  path: "/sitemap/",
});

const villas = getVillas();

const mainPages = [...navLinks.filter((l) => l.href !== "/villas/"), ...footerLinks];

const villaGroups = categoryLabels
  .map(({ key, label }) => ({
    label,
    villas: villas.filter((v) => bedroomCategory(v.data.specs.bedrooms) === key),
  }))
  .filter((g) => g.villas.length > 0);

export default function SiteMapPage() {
  return (
    <>
    <section className="section-pad bg-sand">
      <div className="container-site max-w-3xl">
        <div className="prose-coastal">
          <h1 className="font-serif text-h2 text-navy">Site Map</h1>
          <p className="text-gray-600">
            Every page on the Beachwalk Villas website, in one place.
          </p>

          <h2 className="font-serif text-h3 text-navy mt-8">Main Pages</h2>
          <ul className="space-y-2 text-gray-600">
            {
              mainPages.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))
            }
          </ul>

          <h2 className="font-serif text-h3 text-navy mt-8">
            <Link href="/villas/">Our Villas</Link>
          </h2>
          {
            villaGroups.map((group) => (
              <Fragment key={group.label}>
                <h3 className="font-serif text-lg text-navy mt-6">{group.label}</h3>
                <ul className="space-y-2 text-gray-600">
                  {group.villas.map((villa) => (
                    <li key={villa.id}>
                      <Link href={`/villas/${villa.id}/`}>{villa.data.name}</Link>
                    </li>
                  ))}
                </ul>
              </Fragment>
            ))
          }
        </div>
      </div>
    </section>
    </>
  );
}
