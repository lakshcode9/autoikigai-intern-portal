"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Plus, X, Loader2 } from "lucide-react";

export function CreateCohortModal() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    start_date: "",
    end_date: "",
    max_interns: 10,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.name || !formData.start_date || !formData.end_date) {
      setError("Name, start date, and end date are required");
      return;
    }

    if (new Date(formData.end_date) <= new Date(formData.start_date)) {
      setError("End date must be after start date");
      return;
    }

    setLoading(true);

    const supabase = createClient();
    const { error: insertError } = await supabase.from("cohorts").insert({
      name: formData.name,
      description: formData.description || null,
      start_date: formData.start_date,
      end_date: formData.end_date,
      max_interns: formData.max_interns,
      status: "upcoming",
    });

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    setLoading(false);
    setOpen(false);
    setFormData({
      name: "",
      description: "",
      start_date: "",
      end_date: "",
      max_interns: 10,
    });
    router.refresh();
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="btn-primary"
      >
        <Plus className="w-4 h-4" />
        New Cohort
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setOpen(false)}
          />

          {/* Modal */}
          <div
            className="relative bg-white w-full max-w-md mx-4 p-6"
            style={{ border: "1px solid var(--border-default)" }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-medium">Create Cohort</h2>
              <button
                onClick={() => setOpen(false)}
                className="p-1 hover:bg-gray-100"
              >
                <X className="w-5 h-5" style={{ color: "var(--text-muted)" }} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="label">
                  Name <span style={{ color: "var(--error)" }}>*</span>
                </label>
                <input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input"
                  placeholder="e.g., December 2026 Cohort"
                  required
                />
              </div>

              <div>
                <label htmlFor="description" className="label">Description</label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input"
                  rows={2}
                  placeholder="Optional description"
                  style={{ resize: "vertical", minHeight: "60px" }}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="start_date" className="label">
                    Start Date <span style={{ color: "var(--error)" }}>*</span>
                  </label>
                  <input
                    id="start_date"
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="end_date" className="label">
                    End Date <span style={{ color: "var(--error)" }}>*</span>
                  </label>
                  <input
                    id="end_date"
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    className="input"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="max_interns" className="label">Max Interns</label>
                <input
                  id="max_interns"
                  type="number"
                  value={formData.max_interns}
                  onChange={(e) => setFormData({ ...formData, max_interns: parseInt(e.target.value) || 10 })}
                  className="input"
                  min={1}
                  max={100}
                />
              </div>

              {error && (
                <p className="text-sm" style={{ color: "var(--error)" }}>{error}</p>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary flex-1"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Cohort"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
