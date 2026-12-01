"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  Calendar,
  Users,
  MoreVertical,
  Trash2,
  Edit,
  Loader2,
} from "lucide-react";

interface Cohort {
  id: string;
  name: string;
  description: string | null;
  start_date: string;
  end_date: string;
  max_interns: number;
  status: string;
  enrolled_count: number;
  created_at: string;
}

interface CohortsTableProps {
  cohorts: Cohort[];
}

const STATUS_CONFIG = {
  upcoming: { label: "Upcoming", color: "var(--warning)", bg: "#fef9c3" },
  active: { label: "Active", color: "var(--success)", bg: "#dcfce7" },
  completed: { label: "Completed", color: "var(--text-muted)", bg: "var(--bg-surface)" },
};

export function CohortsTable({ cohorts }: CohortsTableProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this cohort? This cannot be undone.")) return;
    
    setDeleting(id);
    const supabase = createClient();
    const { error } = await supabase.from("cohorts").delete().eq("id", id);
    
    if (error) {
      alert("Failed to delete cohort");
    } else {
      router.refresh();
    }
    setDeleting(null);
    setMenuOpen(null);
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("cohorts")
      .update({ status: newStatus })
      .eq("id", id);
    
    if (error) {
      alert("Failed to update status");
    } else {
      router.refresh();
    }
    setMenuOpen(null);
  };

  if (cohorts.length === 0) {
    return (
      <div
        className="p-12 text-center"
        style={{ background: "var(--bg-surface)", border: "1px dashed var(--border-default)" }}
      >
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          No cohorts yet. Create your first cohort to start enrolling interns.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white" style={{ border: "1px solid var(--border-default)" }}>
      <div className="divide-y" style={{ borderColor: "var(--border-default)" }}>
        {cohorts.map((cohort) => {
          const status = STATUS_CONFIG[cohort.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.upcoming;

          return (
            <div
              key={cohort.id}
              className="p-4 flex items-center gap-4"
            >
              {/* Status badge */}
              <div
                className="px-2 py-1 text-xs font-medium"
                style={{ background: status.bg, color: status.color }}
              >
                {status.label}
              </div>

              {/* Name & description */}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{cohort.name}</p>
                {cohort.description && (
                  <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
                    {cohort.description}
                  </p>
                )}
              </div>

              {/* Dates */}
              <div className="hidden md:flex items-center gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
                <Calendar className="w-3 h-3" />
                {new Date(cohort.start_date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}{" "}
                –{" "}
                {new Date(cohort.end_date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </div>

              {/* Enrolled count */}
              <div className="flex items-center gap-1 text-xs" style={{ color: "var(--text-muted)" }}>
                <Users className="w-3 h-3" />
                {cohort.enrolled_count}/{cohort.max_interns}
              </div>

              {/* Actions menu */}
              <div className="relative">
                <button
                  onClick={() => setMenuOpen(menuOpen === cohort.id ? null : cohort.id)}
                  className="p-2 hover:bg-gray-100 transition-colors"
                >
                  <MoreVertical className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
                </button>

                {menuOpen === cohort.id && (
                  <div
                    className="absolute right-0 top-full mt-1 w-48 py-1 bg-white shadow-lg z-10"
                    style={{ border: "1px solid var(--border-default)" }}
                  >
                    {cohort.status === "upcoming" && (
                      <button
                        onClick={() => handleStatusChange(cohort.id, "active")}
                        className="w-full px-4 py-2 text-sm text-left hover:bg-gray-50"
                      >
                        Mark as Active
                      </button>
                    )}
                    {cohort.status === "active" && (
                      <button
                        onClick={() => handleStatusChange(cohort.id, "completed")}
                        className="w-full px-4 py-2 text-sm text-left hover:bg-gray-50"
                      >
                        Mark as Completed
                      </button>
                    )}
                    {cohort.status === "completed" && (
                      <button
                        onClick={() => handleStatusChange(cohort.id, "upcoming")}
                        className="w-full px-4 py-2 text-sm text-left hover:bg-gray-50"
                      >
                        Reopen Cohort
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(cohort.id)}
                      disabled={deleting === cohort.id}
                      className="w-full px-4 py-2 text-sm text-left hover:bg-gray-50 flex items-center gap-2"
                      style={{ color: "var(--error)" }}
                    >
                      {deleting === cohort.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
