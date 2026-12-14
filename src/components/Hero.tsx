import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import HeroParallax from "./HeroParallax";

interface HeroProps {
  eyebrow?: string;
  headline: string;
  subheadline?: string;
  ctaLabel?: string;
  ctaHref?: string;
  ctaSecondaryLabel?: string;
  ctaSecondaryHref?: string;
  bgVideo?: string;
  /** A public path ("/images/...") or a statically imported image. */
  bgImage?: string | StaticImageData;
  align?: "center" | "left";
  size?: "full" | "large" | "medium";
}

const sizeClasses = {
  full: "min-h-[88vh]",
  large: "min-h-[62vh]",
  medium: "min-h-[44vh]",
};

const BG_ID = "hero-bg";
const bgClass = "absolute inset-0 w-full h-full object-cover will-change-transform";

export default function Hero({
  eyebrow,
  headline,
  subheadline,
  ctaLabel,
  ctaHref = "/villas/",
  ctaSecondaryLabel,
  ctaSecondaryHref,
  bgVideo,
  bgImage = "/images/beachwalk-featured-images.jpg",
  align = "center",
  size = "full",
}: HeroProps) {
  const centered = align === "center";
  const posterSrc = typeof bgImage === "string" ? bgImage : bgImage.src;

  return (
    <section
      className={`relative flex ${centered ? "items-center text-center" : "items-center text-left"} ${sizeClasses[size]} overflow-hidden`}
    >
      {/* Background */}
      {bgVideo ? (
        <video id={BG_ID} className={bgClass} autoPlay muted loop playsInline poster={posterSrc}>
          <source src={bgVideo} type="video/mp4" />
        </video>
      ) : (
        <Image
          id={BG_ID}
          src={bgImage}
          alt=""
          fill
          priority
          sizes="100vw"
          className={bgClass}
        />
      )}
      <HeroParallax targetId={BG_ID} />

      {/* Gradient scrim (always, for legibility over imagery) */}
      <div className="absolute inset-0 scrim" />

      {/* Content */}
      <div className="relative z-10 container-site text-white py-24">
        <div className={`max-w-3xl ${centered ? "mx-auto" : "mr-auto"}`}>
          {eyebrow && (
            <p className="hero-animate-headline font-body font-semibold tracking-[0.18em] uppercase text-sm text-white/85 mb-4">
              {eyebrow}
            </p>
          )}
          <h1 className="font-display text-hero text-balance mb-5 hero-animate-headline text-white capitalize hero-text-shadow">
            {headline}
          </h1>
          {subheadline && (
            <p
              className={`font-body text-lg md:text-xl text-white/90 mb-9 text-balance hero-animate-subheadline ${
                centered ? "max-w-2xl mx-auto" : "max-w-xl"
              }`}
            >
              {subheadline}
            </p>
          )}
          {(ctaLabel || ctaSecondaryLabel) && (
            <div
              className={`flex flex-col sm:flex-row gap-4 hero-animate-cta ${centered ? "justify-center" : "justify-start"}`}
            >
              {ctaLabel && (
                <Link href={ctaHref} className="btn btn-coral">
                  {ctaLabel}
                </Link>
              )}
              {ctaSecondaryLabel && ctaSecondaryHref && (
                <Link href={ctaSecondaryHref} className="btn btn-white">
                  {ctaSecondaryLabel}
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
