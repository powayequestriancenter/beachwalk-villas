import type { Metadata } from "next";
import Image from "next/image";
import Hero from "@/components/Hero";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Local Attractions",
  description:
    "Discover the best local attractions near Beachwalk Villas in Carlsbad, CA — beaches, LEGOLAND, Carlsbad Village, and more.",
  path: "/attractions/",
});

const attractions = [
  {
    name: "Carlsbad State Beach",
    description:
      "Miles of pristine sandy beach just steps from your villa. Perfect for swimming, surfing, and sunset strolls.",
    image: "/images/activities-img-01.jpg",
    distance: "Steps away",
  },
  {
    name: "LEGOLAND California",
    description:
      "The iconic family theme park is just minutes away — a must for families with kids.",
    image: "/images/activities-img-02.jpg",
    distance: "10 min drive",
  },
  {
    name: "Carlsbad Village",
    description:
      "Explore charming shops, restaurants, art galleries, and the famous Carlsbad Farmers Market.",
    image: "/images/carlsbad-sign-picture.jpg",
    distance: "5 min drive",
  },
  {
    name: "The Flower Fields",
    description:
      "Carlsbad's famous 50-acre flower fields bloom every spring with stunning rows of Giant Tecolote Ranunculus.",
    image: "/images/activities-img-04.jpg",
    distance: "8 min drive",
  },
  {
    name: "San Diego Zoo & Safari Park",
    description:
      "World-renowned zoo and safari park — one of the best in the world and just a short drive south.",
    image: "/images/activities-img-05.jpg",
    distance: "35 min drive",
  },
  {
    name: "Torrey Pines State Reserve",
    description:
      "Hike dramatic coastal cliffs with breathtaking Pacific views at this iconic San Diego nature reserve.",
    image: "/images/activities-img-06.jpg",
    distance: "25 min drive",
  },
  {
    name: "Old Town San Diego",
    description:
      "Explore California's historic birthplace with colorful shops, authentic Mexican cuisine, and living history.",
    image: "/images/activities-img-07.jpg",
    distance: "35 min drive",
  },
  {
    name: "Carlsbad Premium Outlets",
    description:
      "Over 90 designer and brand-name outlet stores just minutes from the villas.",
    image: "/images/activities-img-08.jpg",
    distance: "8 min drive",
  },
];

export default function AttractionsPage() {
  return (
    <>
    <Hero
      eyebrow="Near Downtown Carlsbad"
      headline="Explore Carlsbad & Beyond"
      subheadline="World-class attractions, beaches, and adventures — all within minutes of your villa."
      bgImage="/images/carlsbad-sign-pic.jpg"
      size="large"
    />

    <section className="section-pad bg-sand reveal">
      <div className="container-site">
        <div className="max-w-2xl mb-12">
          <span className="eyebrow">Out & about</span>
          <h2 className="section-heading">Things to do near Beachwalk</h2>
          <p className="section-subheading mt-3">
            Carlsbad offers something for everyone — from sun-soaked beaches to
            theme parks, wine tasting to world-class golf.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {
            attractions.map((attraction) => (
              <div key={attraction.name} className="card p-4 flex gap-5 items-center">
                <div className="relative w-28 h-28 flex-shrink-0 overflow-hidden rounded-xl">
                  <Image src={attraction.image} alt={attraction.name} fill sizes="112px" className="w-full h-full object-cover" />
                </div>
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-serif text-lg text-navy">
                      {attraction.name}
                    </h3>
                    <span className="text-xs bg-terracotta/12 text-terracotta px-2.5 py-0.5 rounded-full whitespace-nowrap font-semibold">
                      {attraction.distance}
                    </span>
                  </div>
                  <p className="text-sm text-brand-muted leading-relaxed">
                    {attraction.description}
                  </p>
                </div>
              </div>
            ))
          }
        </div>

        {/* Photo slider strip */}
        <div className="mt-16">
          <h2 className="section-heading mb-6">Carlsbad gallery</h2>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
            {
              [
                "/images/diego-slider-01-1.jpg",
                "/images/diego-slider-02.jpg",
                "/images/diego-slider-03.jpg",
                "/images/diego-slider-04.jpg",
                "/images/diego-slider-05.jpg",
                "/images/diego-slider-06.jpg",
                "/images/diego-slider-07.jpg",
                "/images/diego-slider-08.jpg",
                "/images/diego-slider-09.jpg",
                "/images/diego-slider-10.jpg",
                "/images/diego-slider-17.jpg",
                "/images/diego-slider-18.jpg",
              ].map((src, i) => (
                <div key={src} className="relative aspect-square overflow-hidden rounded-xl">
                  <Image
                    src={src}
                    alt={`Carlsbad photo ${i + 1}`}
                    fill
                    sizes="(min-width: 768px) 200px, 33vw"
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                  />
                </div>
              ))
            }
          </div>
        </div>
      </div>
    </section>
    </>
  );
}
