import { getCommerceProvider } from "@/lib/commerce-provider";
export type { LookbookNote, Product, ProductStatus } from "@/lib/storefront-types";

export async function getProducts() {
  return getCommerceProvider().listProducts();
}

export async function getProductByHandle(handle: string) {
  return getCommerceProvider().getProductByHandle(handle);
}

export async function getLookbookNotes() {
  return getCommerceProvider().getLookbookNotes();
}
