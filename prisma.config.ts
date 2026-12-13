import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Fall back to an empty string so `prisma generate` works in builds
    // that have no database variables; migrations still need the real URL.
    url: process.env.DATABASE_URL_UNPOOLED ?? "",
  },
});
