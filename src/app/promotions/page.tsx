import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Hero from "@/components/Hero";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Promotions & Special Offers",
  description:
    "Check out the latest promotions and special offers at Beachwalk Villas in Carlsbad, CA.",
  path: "/promotions/",
});

export default function PromotionsPage() {
  return (
    <>
    <Hero
      eyebrow="Special offers"
      headline="Promotions & Special Offers"
      subheadline="Exclusive deals for your perfect coastal getaway."
      bgImage="/images/promotions-img-01.jpg"
      size="medium"
    />

    <section className="section-pad bg-sand reveal">
      <div className="container-site">
        <div className="max-w-2xl mb-12">
          <span className="eyebrow">Current deals</span>
          <h2 className="section-heading">Current offers</h2>
          <p className="section-subheading mt-3">
            Take advantage of our seasonal promotions and extended stay offers.
            Use the booking button to see current availability.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {
            [
              {
                title: "Extended Stays",
                description:
                  "Planning a longer visit? Weekly and monthly stays are available. Check booking for details.",
                image: "/images/promotions-img-01.jpg",
                badge: "Weekly & Monthly",
              },
              {
                title: "Last-Minute Deals",
                description:
                  "Check back often — we post last-minute availability specials for flexible travelers.",
                image: "/images/promotions-img-02.jpg",
                badge: "Limited Availability",
              },
              {
                title: "Seasonal Specials",
                description:
                  "Enjoy the best of Carlsbad in the off-season with fewer crowds.",
                image: "/images/promotions-img-03.jpg",
                badge: "Off-Season",
              },
              {
                title: "Return Guest Offer",
                description:
                  "Stayed with us before? Contact us directly to learn about returning guest offers.",
                image: "/images/promotions-img-04.jpg",
                badge: "Loyalty Reward",
              },
            ].map((promo) => (
              <div key={promo.title} className="card overflow-hidden flex flex-col">
                <div className="aspect-[16/9] overflow-hidden relative">
                  <Image
                    src={promo.image}
                    alt={promo.title}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="w-full h-full object-cover"
                  />
                  <span className="badge badge-coral absolute top-4 left-4">
                    {promo.badge}
                  </span>
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="font-serif text-h3 text-navy mb-2">
                    {promo.title}
                  </h3>
                  <p className="text-brand-muted text-sm mb-5 flex-1">{promo.description}</p>
                  <Link href="/contact-us/" className="btn btn-outline text-sm self-start !py-2.5 !px-6">
                    Inquire now
                  </Link>
                </div>
              </div>
            ))
          }
        </div>

      </div>
    </section>
    </>
  );
}
