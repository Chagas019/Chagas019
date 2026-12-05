import type { MetadataRoute } from "next";
import { site, nav } from "@/data/site";
import { categorias } from "@/data/categorias";
import { ferramentasLab } from "@/data/laboratorio";
import { metas, hrefArtigo } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${site.url}${p}`;
  return [
    ...nav.map((n) => ({ url: u(n.href), changeFrequency: "weekly" as const, priority: n.href === "/" ? 1 : 0.8 })),
    ...categorias.map((c) => ({ url: u(`/aprenda/${c.slug}`), changeFrequency: "weekly" as const, priority: 0.7 })),
    ...ferramentasLab.map((f) => ({ url: u(`/laboratorio/${f.slug}`), changeFrequency: "monthly" as const, priority: 0.7 })),
    ...metas().map((a) => ({ url: u(hrefArtigo(a)), lastModified: a.data, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
