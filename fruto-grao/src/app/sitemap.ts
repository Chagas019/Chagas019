import type { MetadataRoute } from "next";
import { products } from "@/data/products";
import { site } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/loja", "/quiz", "/historia", "/loja-fisica", "/guia-de-preparo", "/empresas", "/faq", "/contato"];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...products.map((p) => ({ url: `${site.url}/produto/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
