"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  Clock,
  CheckCircle2,
  XCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Loader2,
} from "lucide-react";

interface Profile {
  id: string;
  full_name: string;
  email: string;
  college: string | null;
  github_url: string | null;
  portfolio_url: string | null;
  interests: string[];
  motivation: string | null;
  application_status: string;
  created_at: string;
}

interface ApplicationsTableProps {
  applications: Profile[];
}

const STATUS_CONFIG = {
  pending: {
    icon: Clock,
    label: "Pending",
    color: "var(--warning)",
    bg: "#fef9c3",
  },
  approved: {
    icon: CheckCircle2,
    label: "Approved",
    color: "var(--success)",
    bg: "#dcfce7",
  },
  rejected: {
    icon: XCircle,
    label: "Rejected",
    color: "var(--error)",
    bg: "#fee2e2",
  },
  active: {
    icon: CheckCircle2,
    label: "Active",
    color: "var(--accent-color)",
    bg: "#e0e7ff",
  },
};

export function ApplicationsTable({ applications }: ApplicationsTableProps) {
  const router = useRouter();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [updating, setUpdating] = useState<string | null>(null);

  const filteredApplications =
    filter === "all"
      ? applications
      : applications.filter((a) => a.application_status === filter);

  const handleStatusChange = async (id: string, newStatus: string) => {
    setUpdating(id);
    const supabase = createClient();

    const { error } = await supabase
      .from("profiles")
      .update({
        application_status: newStatus,
        role: newStatus === "approved" || newStatus === "active" ? "intern" : "applicant",
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      console.error("Error updating status:", error);
      alert("Failed to update status");
    } else {
      router.refresh();
    }
    setUpdating(null);
  };

  return (
    <div className="bg-white" style={{ border: "1px solid var(--border-default)" }}>
      {/* Filter tabs */}
      <div
        className="flex items-center gap-2 px-4 py-3 border-b"
        style={{ borderColor: "var(--border-default)" }}
      >
        {["all", "pending", "approved", "rejected"].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className="px-3 py-1.5 text-sm transition-colors"
            style={{
              background: filter === status ? "var(--accent-color)" : "transparent",
              color: filter === status ? "white" : "var(--text-muted)",
              border: `1px solid ${filter === status ? "var(--accent-color)" : "var(--border-default)"}`,
            }}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="divide-y" style={{ borderColor: "var(--border-default)" }}>
        {filteredApplications.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              No applications found
            </p>
          </div>
        ) : (
          filteredApplications.map((app) => {
            const status =
              STATUS_CONFIG[app.application_status as keyof typeof STATUS_CONFIG] ||
              STATUS_CONFIG.pending;
            const StatusIcon = status.icon;
            const isExpanded = expandedId === app.id;

            return (
              <div key={app.id}>
                {/* Row */}
                <div
                  className="px-4 py-3 flex items-center gap-4 cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : app.id)}
                >
                  {/* Status */}
                  <div
                    className="w-8 h-8 flex items-center justify-center shrink-0"
                    style={{ background: status.bg }}
                  >
                    <StatusIcon className="w-4 h-4" style={{ color: status.color }} />
                  </div>

                  {/* Name & email */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{app.full_name}</p>
                    <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
                      {app.email}
                    </p>
                  </div>

                  {/* College */}
                  <div className="hidden md:block w-32">
                    <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
                      {app.college || "—"}
                    </p>
                  </div>

                  {/* Interests */}
                  <div className="hidden lg:flex gap-1 w-48">
                    {app.interests?.slice(0, 2).map((interest) => (
                      <span key={interest} className="code-tag text-[10px]">
                        {interest}
                      </span>
                    ))}
                    {(app.interests?.length || 0) > 2 && (
                      <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                        +{app.interests.length - 2}
                      </span>
                    )}
                  </div>

                  {/* Date */}
                  <div className="w-24 text-right">
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                      {new Date(app.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>

                  {/* Expand icon */}
                  <div className="w-6">
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
                    ) : (
                      <ChevronDown className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
                    )}
                  </div>
                </div>

                {/* Expanded details */}
                {isExpanded && (
                  <div
                    className="px-4 py-4 bg-gray-50 border-t"
                    style={{ borderColor: "var(--border-default)" }}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Left column */}
                      <div className="space-y-4">
                        <div>
                          <p className="text-xs mono mb-1" style={{ color: "var(--text-muted)" }}>
                            COLLEGE
                          </p>
                          <p className="text-sm">{app.college || "Not provided"}</p>
                        </div>

                        <div>
                          <p className="text-xs mono mb-1" style={{ color: "var(--text-muted)" }}>
                            INTERESTS
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {app.interests?.map((interest) => (
                              <span key={interest} className="code-tag">
                                {interest}
                              </span>
                            )) || <span className="text-sm">None</span>}
                          </div>
                        </div>

                        <div>
                          <p className="text-xs mono mb-1" style={{ color: "var(--text-muted)" }}>
                            LINKS
                          </p>
                          <div className="flex gap-3">
                            {app.github_url && (
                              <a
                                href={app.github_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm link inline-flex items-center gap-1"
                                onClick={(e) => e.stopPropagation()}
                              >
                                GitHub <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                            {app.portfolio_url && (
                              <a
                                href={app.portfolio_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm link inline-flex items-center gap-1"
                                onClick={(e) => e.stopPropagation()}
                              >
                                Portfolio <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                            {!app.github_url && !app.portfolio_url && (
                              <span className="text-sm" style={{ color: "var(--text-muted)" }}>
                                No links
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right column */}
                      <div className="space-y-4">
                        <div>
                          <p className="text-xs mono mb-1" style={{ color: "var(--text-muted)" }}>
                            MOTIVATION
                          </p>
                          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                            {app.motivation || "Not provided"}
                          </p>
                        </div>

                        {/* Actions */}
                        <div>
                          <p className="text-xs mono mb-2" style={{ color: "var(--text-muted)" }}>
                            ACTIONS
                          </p>
                          <div className="flex gap-2">
                            {app.application_status === "pending" && (
                              <>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleStatusChange(app.id, "approved");
                                  }}
                                  disabled={updating === app.id}
                                  className="btn-primary text-sm py-1.5 px-3"
                                  style={{ background: "var(--success)" }}
                                >
                                  {updating === app.id ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    "Approve"
                                  )}
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleStatusChange(app.id, "rejected");
                                  }}
                                  disabled={updating === app.id}
                                  className="btn-secondary text-sm py-1.5 px-3"
                                  style={{ color: "var(--error)" }}
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            {app.application_status === "approved" && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleStatusChange(app.id, "active");
                                }}
                                disabled={updating === app.id}
                                className="btn-primary text-sm py-1.5 px-3"
                              >
                                {updating === app.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  "Mark Active"
                                )}
                              </button>
                            )}
                            {(app.application_status === "rejected" ||
                              app.application_status === "approved") && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleStatusChange(app.id, "pending");
                                }}
                                disabled={updating === app.id}
                                className="btn-ghost text-sm py-1.5 px-3"
                              >
                                Reset to Pending
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
