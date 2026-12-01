export const instant = false;

import { createClient } from "@/lib/supabase/server";
import { Clock, CheckCircle2, XCircle, Users } from "lucide-react";
import { ApplicationsTable } from "@/components/admin/ApplicationsTable";

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  // Get application counts by status
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, application_status")
    .neq("role", "admin");

  const counts = {
    pending: profiles?.filter((p) => p.application_status === "pending").length || 0,
    approved: profiles?.filter((p) => p.application_status === "approved").length || 0,
    rejected: profiles?.filter((p) => p.application_status === "rejected").length || 0,
    total: profiles?.length || 0,
  };

  // Get recent applications
  const { data: applications } = await supabase
    .from("profiles")
    .select("*")
    .neq("role", "admin")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <p className="section-label">Admin Dashboard</p>
        <h1 className="text-2xl font-medium tracking-tight">Applications</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-4" style={{ border: "1px solid var(--border-default)" }}>
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 flex items-center justify-center"
              style={{ background: "#fef9c3" }}
            >
              <Clock className="w-5 h-5" style={{ color: "var(--warning)" }} />
            </div>
            <div>
              <p className="text-2xl font-semibold">{counts.pending}</p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>Pending</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4" style={{ border: "1px solid var(--border-default)" }}>
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 flex items-center justify-center"
              style={{ background: "#dcfce7" }}
            >
              <CheckCircle2 className="w-5 h-5" style={{ color: "var(--success)" }} />
            </div>
            <div>
              <p className="text-2xl font-semibold">{counts.approved}</p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>Approved</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4" style={{ border: "1px solid var(--border-default)" }}>
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 flex items-center justify-center"
              style={{ background: "#fee2e2" }}
            >
              <XCircle className="w-5 h-5" style={{ color: "var(--error)" }} />
            </div>
            <div>
              <p className="text-2xl font-semibold">{counts.rejected}</p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>Rejected</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4" style={{ border: "1px solid var(--border-default)" }}>
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 flex items-center justify-center"
              style={{ background: "var(--bg-surface)" }}
            >
              <Users className="w-5 h-5" style={{ color: "var(--text-muted)" }} />
            </div>
            <div>
              <p className="text-2xl font-semibold">{counts.total}</p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>Total</p>
            </div>
          </div>
        </div>
      </div>

      {/* Applications table */}
      <ApplicationsTable applications={applications || []} />
    </div>
  );
}
