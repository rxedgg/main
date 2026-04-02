import type { MetadataRoute } from "next";
import { getProducts } from "@/data/store";
import { getSiteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const products = await getProducts();
  const now = new Date();

  const staticRoutes = ["", "/collection", "/support"].map((path) => ({
    url: new URL(path || "/", siteUrl).toString(),
    lastModified: now
  }));

  const productRoutes = products.map((product) => ({
    url: new URL(`/product/${product.handle}`, siteUrl).toString(),
    lastModified: now
  }));

  return [...staticRoutes, ...productRoutes];
}
