import { createClient } from "@libsql/client";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const db = createClient({
  url: process.env.TURSO_DB_URL,
  authToken: process.env.TURSO_DB_TOKEN,
});

async function cleanupAdmins() {
  try {
    console.log("Removing all admins except laurierhab@gmail.com...\n");

    // Get all admins first
    const before = await db.execute("SELECT id, email, name FROM admins");
    console.log(`Found ${before.rows.length} admin(s) before cleanup:\n`);
    before.rows.forEach(row => {
      console.log(`  - ${row.email} (${row.name})`);
    });

    // Delete all except laurierhab@gmail.com
    await db.execute({
      sql: "DELETE FROM admins WHERE email != ?",
      args: ["laurierhab@gmail.com"],
    });

    // Get remaining admins
    const after = await db.execute("SELECT id, email, name FROM admins");
    console.log(`\n✅ Cleanup complete! ${after.rows.length} admin(s) remaining:\n`);
    after.rows.forEach(row => {
      console.log(`  - ${row.email} (${row.name})`);
    });
    console.log("");
  } catch (err) {
    console.error("❌ Error:", err);
    process.exit(1);
  }
}

cleanupAdmins();
