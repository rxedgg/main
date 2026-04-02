export type PersistenceStrategy = {
  runtimeProvider: "sqlite";
  deploymentTarget: "postgresql";
  databaseUrlConfigured: boolean;
  summary: string;
  items: Array<{
    label: string;
    status: "ready" | "needs_attention";
    detail: string;
  }>;
};

function env(name: string) {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

export function getPersistenceStrategy(): PersistenceStrategy {
  const databaseUrlConfigured = Boolean(env("DATABASE_URL"));

  return {
    runtimeProvider: "sqlite",
    deploymentTarget: "postgresql",
    databaseUrlConfigured,
    summary:
      "Local development persists through SQLite, while deployed environments are expected to use PostgreSQL as the production database target.",
    items: [
      {
        label: "Local bridge",
        status: "ready",
        detail: "SQLite is active for local customer, cart, and order persistence."
      },
      {
        label: "Production target",
        status: "ready",
        detail: "PostgreSQL is the selected deployment database target for production."
      },
      {
        label: "Connection string",
        status: databaseUrlConfigured ? "ready" : "needs_attention",
        detail: databaseUrlConfigured
          ? "A DATABASE_URL value is present for deployed environments."
          : "Set DATABASE_URL before wiring the deployed persistence layer to PostgreSQL."
      }
    ]
  };
}
