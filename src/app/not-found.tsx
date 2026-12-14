import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page Not Found" };

export default function NotFound() {
  return (
    <section className="min-h-[64vh] flex items-center justify-center bg-sand">
      <div className="text-center px-4">
        <p className="font-serif text-8xl text-terracotta mb-4">404</p>
        <h1 className="font-serif text-h1 text-navy mb-4">Page not found</h1>
        <p className="text-brand-muted max-w-md mx-auto mb-8">
          The page you&apos;re looking for doesn&apos;t exist or may have moved. Let&apos;s get you back to the beach.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/" className="btn btn-primary">
            Go home
          </Link>
          <Link href="/villas/" className="btn btn-outline">
            View villas
          </Link>
        </div>
      </div>
    </section>
  );
}
