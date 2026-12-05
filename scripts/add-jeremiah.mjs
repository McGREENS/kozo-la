import { createClient } from "@libsql/client";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const db = createClient({
  url: process.env.TURSO_DB_URL,
  authToken: process.env.TURSO_DB_TOKEN,
});

async function addJeremiah() {
  try {
    console.log("Adding Jeremiah admin user...\n");

    const email = "jeremiah@kozousa.com";
    const password = "Jeremiah@Kozo2026";
    const name = "Jeremiah";

    // Check if user already exists
    const existing = await db.execute({
      sql: "SELECT email FROM admins WHERE email = ?",
      args: [email],
    });

    if (existing.rows.length > 0) {
      console.log("⚠️  User already exists with this email.\n");
      return;
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Insert admin
    await db.execute({
      sql: "INSERT INTO admins (email, password, name) VALUES (?, ?, ?)",
      args: [email, passwordHash, name],
    });

    console.log("✅ Admin user created successfully!\n");
    console.log("📋 Credentials:");
    console.log(`   Email:    ${email}`);
    console.log(`   Password: ${password}`);
    console.log(`   Name:     ${name}\n`);
  } catch (err) {
    console.error("❌ Error:", err);
    process.exit(1);
  }
}

addJeremiah();
