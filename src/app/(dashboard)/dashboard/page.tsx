export const instant = false;

import { createClient } from "@/lib/supabase/server";
import { Clock, CheckCircle2, XCircle, AlertCircle } from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Get profile and application status
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user?.id)
    .single();

  const applicationStatus = profile?.application_status || "pending";

  const statusConfig = {
    pending: {
      icon: Clock,
      title: "Application under review",
      description: "We are reviewing your application. You will hear from us soon.",
      color: "var(--warning)",
      bg: "#fef9c3",
      border: "#fde047",
    },
    approved: {
      icon: CheckCircle2,
      title: "Application approved",
      description: "Welcome to Autoikigai! Check your email for next steps.",
      color: "var(--success)",
      bg: "#dcfce7",
      border: "#86efac",
    },
    rejected: {
      icon: XCircle,
      title: "Application not accepted",
      description: "Thank you for your interest. Feel free to apply again in the future.",
      color: "var(--error)",
      bg: "#fee2e2",
      border: "#fca5a5",
    },
    active: {
      icon: CheckCircle2,
      title: "Active intern",
      description: "You are currently an active intern at Autoikigai.",
      color: "var(--accent-color)",
      bg: "#e0e7ff",
      border: "#a5b4fc",
    },
  };

  const status = statusConfig[applicationStatus as keyof typeof statusConfig] || statusConfig.pending;
  const StatusIcon = status.icon;

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <p className="section-label">Dashboard</p>
        <h1 className="text-2xl font-medium tracking-tight">
          Welcome back, {profile?.full_name?.split(" ")[0] || "there"}
        </h1>
      </div>

      {/* Application status card */}
      <div
        className="p-6 mb-8"
        style={{
          background: status.bg,
          border: `1px solid ${status.border}`,
        }}
      >
        <div className="flex items-start gap-4">
          <div
            className="w-10 h-10 flex items-center justify-center shrink-0"
            style={{ background: "white", border: `1px solid ${status.border}` }}
          >
            <StatusIcon className="w-5 h-5" style={{ color: status.color }} />
          </div>
          <div>
            <h2 className="font-medium mb-1" style={{ color: status.color }}>
              {status.title}
            </h2>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              {status.description}
            </p>
          </div>
        </div>
      </div>

      {/* Quick info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="card-header">
            <p className="text-xs mono" style={{ color: "var(--text-muted)" }}>YOUR EMAIL</p>
          </div>
          <div className="card-body">
            <p className="text-sm font-medium truncate">{user?.email}</p>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <p className="text-xs mono" style={{ color: "var(--text-muted)" }}>INTERESTS</p>
          </div>
          <div className="card-body">
            {profile?.interests?.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {profile.interests.slice(0, 3).map((interest: string) => (
                  <span key={interest} className="code-tag text-[10px]">
                    {interest}
                  </span>
                ))}
                {profile.interests.length > 3 && (
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                    +{profile.interests.length - 3} more
                  </span>
                )}
              </div>
            ) : (
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>None selected</p>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <p className="text-xs mono" style={{ color: "var(--text-muted)" }}>APPLIED ON</p>
          </div>
          <div className="card-body">
            <p className="text-sm font-medium">
              {profile?.created_at
                ? new Date(profile.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : "—"}
            </p>
          </div>
        </div>
      </div>

      {/* Info notice */}
      {applicationStatus === "pending" && (
        <div
          className="mt-8 p-4 flex items-start gap-3"
          style={{ background: "var(--bg-surface)", border: "1px dashed var(--border-default)" }}
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: "var(--text-muted)" }} />
          <div>
            <p className="text-sm font-medium mb-1">What happens next?</p>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              We review applications on a rolling basis. If your application is approved, you will receive
              an email with details about your internship, including start date and project assignments.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
