import type { Metadata } from "next";
import { readdirSync } from "node:fs";
import path from "node:path";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { AdminLogin } from "@/components/admin/login";
import { AdminDashboard } from "@/components/admin/dashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Manager Console — Travel with Horus",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  if (!(await isAdminAuthenticated())) return <AdminLogin />;
  let housePhotos: string[] = [];
  try {
    housePhotos = readdirSync(path.join(process.cwd(), "public", "images"), { withFileTypes: true })
      .filter((entry) => entry.isFile() && /\.(jpe?g|png|webp)$/i.test(entry.name))
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b, "en"))
      .map((filename) => `/images/${encodeURIComponent(filename)}`);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  return <AdminDashboard housePhotos={housePhotos} />;
}
