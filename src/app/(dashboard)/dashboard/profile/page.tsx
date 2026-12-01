"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Loader2, Save } from "lucide-react";

const INTEREST_OPTIONS = [
  "Applied AI",
  "Software Development",
  "Automation",
  "Research",
  "Data Processing",
  "Intelligent Systems",
];

interface Profile {
  id: string;
  full_name: string;
  email: string;
  college: string | null;
  github_url: string | null;
  portfolio_url: string | null;
  interests: string[];
  motivation: string | null;
}

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    async function loadProfile() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      setProfile(data);
      setLoading(false);
    }

    loadProfile();
  }, [router]);

  const handleInterestToggle = (interest: string) => {
    if (!profile) return;
    setProfile({
      ...profile,
      interests: profile.interests?.includes(interest)
        ? profile.interests.filter((i) => i !== interest)
        : [...(profile.interests || []), interest],
    });
  };

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    setMessage(null);

    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: profile.full_name,
        college: profile.college || null,
        github_url: profile.github_url || null,
        portfolio_url: profile.portfolio_url || null,
        interests: profile.interests,
        motivation: profile.motivation || null,
      })
      .eq("id", profile.id);

    if (error) {
      setMessage({ type: "error", text: "Failed to save changes" });
    } else {
      setMessage({ type: "success", text: "Profile updated" });
      router.refresh();
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--text-muted)" }} />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-12">
        <p style={{ color: "var(--text-muted)" }}>Profile not found</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <p className="section-label">Dashboard</p>
        <h1 className="text-2xl font-medium tracking-tight">Profile</h1>
      </div>

      {/* Form */}
      <div className="max-w-2xl">
        <div className="card">
          <div className="card-body space-y-5">
            {/* Name */}
            <div>
              <label htmlFor="fullName" className="label">Full name</label>
              <input
                id="fullName"
                type="text"
                value={profile.full_name}
                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                className="input"
              />
            </div>

            {/* Email (read-only) */}
            <div>
              <label htmlFor="email" className="label">Email</label>
              <input
                id="email"
                type="email"
                value={profile.email}
                disabled
                className="input"
                style={{ background: "var(--bg-surface)", color: "var(--text-muted)" }}
              />
              <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                Email cannot be changed
              </p>
            </div>

            {/* College */}
            <div>
              <label htmlFor="college" className="label">College / Institution</label>
              <input
                id="college"
                type="text"
                value={profile.college || ""}
                onChange={(e) => setProfile({ ...profile, college: e.target.value })}
                className="input"
                placeholder="Your college or university"
              />
            </div>

            {/* Links */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="github" className="label">GitHub URL</label>
                <input
                  id="github"
                  type="url"
                  value={profile.github_url || ""}
                  onChange={(e) => setProfile({ ...profile, github_url: e.target.value })}
                  className="input"
                  placeholder="https://github.com/..."
                />
              </div>
              <div>
                <label htmlFor="portfolio" className="label">Portfolio URL</label>
                <input
                  id="portfolio"
                  type="url"
                  value={profile.portfolio_url || ""}
                  onChange={(e) => setProfile({ ...profile, portfolio_url: e.target.value })}
                  className="input"
                  placeholder="https://..."
                />
              </div>
            </div>

            {/* Interests */}
            <div>
              <label className="label">Areas of interest</label>
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((interest) => (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => handleInterestToggle(interest)}
                    className="px-3 py-1.5 text-sm transition-colors"
                    style={{
                      background: profile.interests?.includes(interest)
                        ? "var(--accent-color)"
                        : "var(--bg-surface)",
                      color: profile.interests?.includes(interest)
                        ? "#fff"
                        : "var(--text-secondary)",
                      border: `1px solid ${
                        profile.interests?.includes(interest)
                          ? "var(--accent-color)"
                          : "var(--border-default)"
                      }`,
                    }}
                  >
                    {interest}
                  </button>
                ))}
              </div>
            </div>

            {/* Motivation */}
            <div>
              <label htmlFor="motivation" className="label">Motivation</label>
              <textarea
                id="motivation"
                value={profile.motivation || ""}
                onChange={(e) => setProfile({ ...profile, motivation: e.target.value })}
                className="input"
                rows={3}
                placeholder="Why do you want to work with us?"
                style={{ resize: "vertical", minHeight: "80px" }}
              />
            </div>

            {/* Message */}
            {message && (
              <p
                className="text-sm"
                style={{ color: message.type === "success" ? "var(--success)" : "var(--error)" }}
              >
                {message.text}
              </p>
            )}

            {/* Save button */}
            <div className="pt-4" style={{ borderTop: "1px dashed var(--border-default)" }}>
              <button
                onClick={handleSave}
                disabled={saving}
                className="btn-primary"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save changes
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
