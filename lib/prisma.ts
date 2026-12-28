import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

// Ensure global type declaration for Next.js hot reload in development
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};


function sanitizeDatabaseUrl(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  let str = raw.trim();
  // Strip surrounding double quotes or single quotes (often present when pasted into Vercel UI)
  if (
    (str.startsWith('"') && str.endsWith('"')) ||
    (str.startsWith("'") && str.endsWith("'"))
  ) {
    str = str.slice(1, -1).trim();
  }
  if (!str || str === "undefined" || str === "null") {
    return undefined;
  }
  try {
    // Validate that it forms a valid URL
    new URL(str);
    return str;
  } catch {
    return undefined;
  }
}

function resolveConnectionString(): string {
  const envUrl =
    sanitizeDatabaseUrl(process.env.DATABASE_URL) ||
    sanitizeDatabaseUrl(process.env.POSTGRES_PRISMA_URL) ||
    sanitizeDatabaseUrl(process.env.POSTGRES_URL) ||
    sanitizeDatabaseUrl(process.env.POSTGRES_URL_NON_POOLING) ||
    sanitizeDatabaseUrl(process.env.NEON_DATABASE_URL);

  if (!envUrl) throw new Error("Configure DATABASE_URL with a valid PostgreSQL connection string.");
  return envUrl;
}

function createPrismaClient(): PrismaClient {
  const connectionString = resolveConnectionString();

  const adapter = new PrismaPg({ connectionString, connectionTimeoutMillis: 10000 });
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;
