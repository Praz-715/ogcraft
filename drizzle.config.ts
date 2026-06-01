import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// drizzle-kit jalan di proses terpisah (bukan Next), jadi muat .env.local manual.
config({ path: ".env.local" });

export default defineConfig({
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
