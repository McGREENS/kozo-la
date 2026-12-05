import { createClient } from "@libsql/client";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const db = createClient({
  url: process.env.TURSO_DB_URL,
  authToken: process.env.TURSO_DB_TOKEN,
});

async function listAdmins() {
  try {
    console.log("📋 Fetching all admins from 'admins' table...\n");

    const result = await db.execute(
      "SELECT * FROM admins ORDER BY created_at ASC"
    );

    if (result.rows.length === 0) {
      console.log("⚠️  No admins found in the database.\n");
      return;
    }

    console.log(`Found ${result.rows.length} admin(s):\n`);
    console.log("─".repeat(100));

    result.rows.forEach((row) => {
      console.log(`\nID:         ${row.id}`);
      console.log(`Email:      ${row.email}`);
      console.log(`Name:       ${row.name || 'N/A'}`);
      console.log(`Role:       ${row.role || 'admin'}`);
      console.log(`Created:    ${row.created_at ? new Date(row.created_at).toLocaleString() : 'N/A'}`);
      console.log("─".repeat(100));
    });

    console.log("\n");
  } catch (err) {
    console.error("❌ Error fetching admins:", err);
    process.exit(1);
  }
}

listAdmins();
