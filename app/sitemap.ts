import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** Neue Seiten hier eintragen, damit Google sie findet. */
const routes: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
  { path: "/", priority: 1, changeFrequency: "monthly" },
  { path: "/ueber-uns", priority: 0.8, changeFrequency: "monthly" },
  { path: "/karriere", priority: 0.8, changeFrequency: "weekly" },
  { path: "/impressum", priority: 0.2, changeFrequency: "yearly" },
  { path: "/datenschutz", priority: 0.2, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map(({ path, priority, changeFrequency }) => ({
    url: `${SITE_URL}${path === "/" ? "" : path}`,
    lastModified: new Date(),
    changeFrequency,
    priority,
  }));
}
