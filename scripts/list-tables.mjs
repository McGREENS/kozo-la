import { createClient } from "@libsql/client";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const db = createClient({
  url: process.env.TURSO_DB_URL,
  authToken: process.env.TURSO_DB_TOKEN,
});

async function listTables() {
  try {
    console.log("📋 Fetching all tables in the database...\n");

    const result = await db.execute(
      "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"
    );

    if (result.rows.length === 0) {
      console.log("⚠️  No tables found in the database.\n");
      return;
    }

    console.log(`Found ${result.rows.length} table(s):\n`);
    console.log("─".repeat(60));

    result.rows.forEach((row) => {
      const tableName = row[0];
      console.log(`  • ${tableName}`);
    });

    console.log("─".repeat(60));
    console.log("\n");
  } catch (err) {
    console.error("❌ Error fetching tables:", err);
    process.exit(1);
  }
}

listTables();
