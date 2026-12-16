// Villa content loader — replaces Astro's content collection.
// Reads content/villas/*.md at build time (server only) and validates the
// frontmatter with the same schema the Astro site used.
import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import { z } from "zod";

const CONTENT_DIR = path.join(process.cwd(), "content/villas");
const PUBLIC_DIR = path.join(process.cwd(), "public");

/** A public image path ("/images/...") that must exist under /public. */
const publicImage = z
  .string()
  .startsWith("/images/")
  .superRefine((p, ctx) => {
    if (!fs.existsSync(path.join(PUBLIC_DIR, p))) ctx.addIssue({ code: "custom", message: `Image not found in public/: ${p}` });
  });

export const villaSchema = z.object({
  name: z.string(),
  unitNumber: z.number(),
  category: z.enum(["Studio", "One Bedroom", "Two Bedroom", "Three Bedroom Penthouse"]),
  viewType: z.string(),
  status: z.enum(["available", "occupied", "maintenance"]).default("available"),
  image: publicImage,
  galleryImages: z.array(publicImage).default([]),
  specs: z.object({
    bedrooms: z.number(),
    bathrooms: z.number(),
    maxGuests: z.number(),
    sqft: z.number(),
  }),
  guestyUrl: z.url(),
  layout: z.string().optional(),
  tagline: z.string().optional(),
  featured: z.boolean().default(false),
  unitAmenities: z.array(z.string()).default([]),
  metaDescription: z.string().optional(),
  sortOrder: z.number().default(0),
});

export type VillaData = z.infer<typeof villaSchema>;
export interface Villa {
  /** URL slug = file name without .md (same as the Astro collection id). */
  id: string;
  data: VillaData;
  /** Body rendered from Markdown to HTML. */
  html: string;
}

let cache: Villa[] | null = null;

/** All villas, sorted by sortOrder. Throws at build time if any file is invalid. */
export function getVillas(): Villa[] {
  if (cache) return cache;
  cache = fs
    .readdirSync(CONTENT_DIR)
    .filter((f) => f.endsWith(".md"))
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(CONTENT_DIR, file), "utf8"));
      const parsed = villaSchema.safeParse(data);
      if (!parsed.success) {
        throw new Error(`Invalid villa frontmatter in content/villas/${file}:\n${z.prettifyError(parsed.error)}`);
      }
      return { id: file.replace(/\.md$/, ""), data: parsed.data, html: marked.parse(content, { async: false }) };
    })
    .sort((a, b) => a.data.sortOrder - b.data.sortOrder);
  return cache;
}

export function getVilla(id: string): Villa | undefined {
  return getVillas().find((v) => v.id === id);
}
