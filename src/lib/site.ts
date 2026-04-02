export const siteConfig = {
  name: "Synth Era",
  shortName: "Synth Era",
  title: "Synth Era | Modern Armor",
  description:
    "Editorial outerwear storefront for limited cold-city drops, glass-layered commerce, and premium preorder storytelling.",
  locale: "en_US"
} as const;

export function getSiteUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (!configuredUrl) {
    return new URL("http://localhost:3000");
  }

  const normalizedUrl = configuredUrl.startsWith("http")
    ? configuredUrl
    : `https://${configuredUrl}`;

  return new URL(normalizedUrl);
}
