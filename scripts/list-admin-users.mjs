import { createClient } from "@libsql/client";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const db = createClient({
  url: process.env.TURSO_DB_URL,
  authToken: process.env.TURSO_DB_TOKEN,
});

async function listAdminUsers() {
  try {
    console.log("📋 Fetching all admin users...\n");

    const result = await db.execute(
      "SELECT id, email, name, role, is_active, created_at FROM admin_users ORDER BY created_at ASC"
    );

    if (result.rows.length === 0) {
      console.log("⚠️  No admin users found in the database.\n");
      return;
    }

    console.log(`Found ${result.rows.length} admin user(s):\n`);
    console.log("─".repeat(100));

    result.rows.forEach((row) => {
      const id = row[0];
      const email = row[1];
      const name = row[2];
      const role = row[3];
      const isActive = row[4];
      const createdAt = row[5];

      console.log(`\nID:         ${id}`);
      console.log(`Email:      ${email}`);
      console.log(`Name:       ${name}`);
      console.log(`Role:       ${role}`);
      console.log(`Status:     ${isActive ? '✅ Active' : '❌ Inactive'}`);
      console.log(`Created:    ${new Date(createdAt).toLocaleString()}`);
      console.log("─".repeat(100));
    });

    console.log("\n");
  } catch (err) {
    console.error("❌ Error fetching admin users:", err);
    process.exit(1);
  }
}

listAdminUsers();
