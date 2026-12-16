import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { getVillas } from "@/lib/villas";

export const dynamic = "force-static";

const PAGES = [
  "/",
  "/amenities/",
  "/attractions/",
  "/contact-us/",
  "/health-and-safety/",
  "/privacy-policy/",
  "/promotions/",
  "/reservation-policies/",
  "/sitemap/",
  "/villas/",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const villaPaths = getVillas().map((v) => `/villas/${v.id}/`);
  return [...PAGES, ...villaPaths].map((path) => ({ url: new URL(path, SITE_URL).toString() }));
}
