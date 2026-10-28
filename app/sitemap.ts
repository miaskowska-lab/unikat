import type { MetadataRoute } from "next";

const BASE = "https://unikatedu.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: BASE, changeFrequency: "monthly", priority: 1 },
    { url: `${BASE}/en`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/polityka-prywatnosci`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
