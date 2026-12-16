"use client";

import Link from "next/link";
import { useState } from "react";

interface MapEmbedProps {
  src: string;
  title: string;
  openUrl: string;
}

/** Click-to-load Google Map: Google is not contacted until the visitor asks for the map. */
export default function MapEmbed({ src, title, openUrl }: MapEmbedProps) {
  const [loaded, setLoaded] = useState(false);

  if (loaded) {
    return (
      <iframe
        title={title}
        src={src}
        width="100%"
        height="420"
        style={{ border: 0, display: "block" }}
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    );
  }

  return (
    <div id="map-embed" className="flex h-[420px] flex-col items-center justify-center gap-4 bg-sand px-6 text-center">
      <p className="max-w-md text-sm text-brand-muted">
        Loading the interactive map connects your browser to Google, which may set cookies. See our{" "}
        <Link href="/privacy-policy/" className="underline text-seafoam">
          Privacy Policy
        </Link>
        .
      </p>
      <button type="button" id="map-load" className="btn btn-primary" onClick={() => setLoaded(true)}>
        Load interactive map
      </button>
      <a href={openUrl} target="_blank" rel="noopener noreferrer" className="text-sm underline text-seafoam">
        Or open in Google Maps
      </a>
    </div>
  );
}
