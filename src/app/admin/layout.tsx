export const instant = false;

import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { AdminNav } from "@/components/admin/AdminNav";
import { UserMenu } from "@/components/dashboard/UserMenu";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Get profile and check admin role
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header
        className="border-b sticky top-0 z-50"
        style={{ background: "var(--accent-color)", borderColor: "var(--accent-color)" }}
      >
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="flex items-center gap-2">
              <div
                className="w-6 h-6 flex items-center justify-center text-xs font-bold"
                style={{ background: "white", color: "var(--accent-color)" }}
              >
                A
              </div>
              <span className="text-sm font-semibold tracking-tight text-white">Autoikigai</span>
              <span
                className="text-xs mono px-2 py-0.5"
                style={{ background: "rgba(255,255,255,0.2)", color: "white" }}
              >
                ADMIN
              </span>
            </Link>
            <AdminNav />
          </div>
          <UserMenu user={user} profile={profile} />
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
