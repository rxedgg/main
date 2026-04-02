import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { LookbookNote, Product } from "@/lib/storefront-types";

export type CatalogData = {
  products: Product[];
  lookbookNotes: LookbookNote[];
};

const CATALOG_PATH = path.join(process.cwd(), "data", "catalog.json");

export async function readCatalog(): Promise<CatalogData> {
  const raw = await readFile(CATALOG_PATH, "utf8");
  return JSON.parse(raw) as CatalogData;
}

export async function writeCatalog(catalog: CatalogData) {
  await writeFile(CATALOG_PATH, JSON.stringify(catalog, null, 2), "utf8");
}
