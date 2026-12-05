import { getSession } from "@/app/lib/session";
import { db } from "@/app/lib/db";
import { redirect } from "next/navigation";
import DashboardClient from "./DashboardClient";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const result = await db.execute({
    sql: "SELECT name, email FROM admins WHERE id = ?",
    args: [session.userId],
  });
  const admin = result.rows[0];

  return <DashboardClient admin={{ name: admin?.name as string, email: admin?.email as string }} />;
}
