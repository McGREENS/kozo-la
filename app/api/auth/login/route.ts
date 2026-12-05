import { NextRequest, NextResponse } from "next/server";
import { db } from "@/app/lib/db";
import { createSession } from "@/app/lib/session";
import { generateOTP, sendOTPEmail } from "@/app/lib/email";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  const { email, password, otp, action } = await req.json();

  if (!email || !password)
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  // Step 1: Verify credentials and send OTP
  if (!otp || action === "request_otp") {
    const result = await db.execute({
      sql: "SELECT * FROM admins WHERE email = ?",
      args: [email],
    });

    const admin = result.rows[0];
    if (!admin)
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

    const valid = await bcrypt.compare(password, admin.password as string);
    if (!valid)
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

    // Generate OTP
    const otpCode = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // 10 minutes

    // Store OTP in database
    await db.execute({
      sql: "INSERT INTO login_otps (admin_id, otp, expires_at) VALUES (?, ?, ?)",
      args: [admin.id, otpCode, expiresAt],
    });

    // Send OTP via email
    try {
      await sendOTPEmail(email, otpCode, admin.name as string);
    } catch (err) {
      console.error("Failed to send OTP email:", err);
      return NextResponse.json({ error: "Failed to send verification code" }, { status: 500 });
    }

    return NextResponse.json({ 
      ok: true, 
      requiresOtp: true,
      message: "Verification code sent to your email" 
    });
  }

  // Step 2: Verify OTP and complete login
  const result = await db.execute({
    sql: "SELECT * FROM admins WHERE email = ?",
    args: [email],
  });

  const admin = result.rows[0];
  if (!admin)
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

  // Verify OTP
  const otpResult = await db.execute({
    sql: `SELECT * FROM login_otps 
          WHERE admin_id = ? AND otp = ? AND verified = 0 AND expires_at > datetime('now')
          ORDER BY created_at DESC LIMIT 1`,
    args: [admin.id, otp],
  });

  if (otpResult.rows.length === 0) {
    return NextResponse.json({ error: "Invalid or expired verification code" }, { status: 401 });
  }

  // Mark OTP as verified
  await db.execute({
    sql: "UPDATE login_otps SET verified = 1 WHERE id = ?",
    args: [otpResult.rows[0].id],
  });

  // Create session
  await createSession(admin.id as number);
  return NextResponse.json({ ok: true });
}
