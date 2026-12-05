import { createClient } from "@libsql/client";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const db = createClient({
  url: process.env.TURSO_DB_URL,
  authToken: process.env.TURSO_DB_TOKEN,
});

async function addAdmin() {
  try {
    console.log("Adding admin user...\n");

    const email = "laurierhab@gmail.com";
    const password = "Admin@Kozo2026";
    const name = "Laurier HABIYAREMYE";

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
    console.log("⚠️  IMPORTANT: Change this password after first login!\n");
  } catch (err) {
    console.error("❌ Error:", err);
    process.exit(1);
  }
}

addAdmin();
