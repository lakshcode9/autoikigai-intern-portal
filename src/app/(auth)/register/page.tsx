"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Loader2, CheckCircle2 } from "lucide-react";

const INTEREST_OPTIONS = [
  "Applied AI",
  "Software Development",
  "Automation",
  "Research",
  "Data Processing",
  "Intelligent Systems",
];

export default function RegisterPage() {
  const router = useRouter();
  
  const [step, setStep] = useState<"form" | "success">("form");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    college: "",
    github: "",
    portfolio: "",
    interests: [] as string[],
    motivation: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleInterestToggle = (interest: string) => {
    setFormData((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    if (formData.interests.length === 0) {
      setError("Please select at least one area of interest");
      return;
    }

    setLoading(true);

    const supabase = createClient();
    
    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
      options: {
        data: {
          full_name: formData.fullName,
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    // Create profile
    if (authData.user) {
      const { error: profileError } = await supabase.from("profiles").insert({
        id: authData.user.id,
        full_name: formData.fullName,
        email: formData.email,
        college: formData.college || null,
        github_url: formData.github || null,
        portfolio_url: formData.portfolio || null,
        interests: formData.interests,
        motivation: formData.motivation || null,
      });

      if (profileError) {
        console.error("Profile creation error:", profileError);
        // Don't fail registration if profile creation fails
        // Profile can be created later
      }
    }

    setLoading(false);
    setStep("success");
  };

  if (step === "success") {
    return (
      <div className="text-center py-8">
        <div
          className="w-16 h-16 mx-auto mb-6 flex items-center justify-center"
          style={{ background: "#dcfce7", border: "1px solid #86efac" }}
        >
          <CheckCircle2 className="w-8 h-8" style={{ color: "var(--success)" }} />
        </div>
        <h1 className="text-2xl font-medium tracking-tight mb-3">Application submitted</h1>
        <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>
          Check your email to verify your account. We will review your application and get back to you.
        </p>
        <Link href="/login" className="btn-primary">
          Go to sign in
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <p className="section-label">Intern Portal</p>
        <h1 className="text-2xl font-medium tracking-tight">Apply to join</h1>
        <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
          Tell us about yourself and what you want to work on.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Required fields */}
        <div>
          <label htmlFor="fullName" className="label">
            Full name <span style={{ color: "var(--error)" }}>*</span>
          </label>
          <input
            id="fullName"
            type="text"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            className="input"
            placeholder="Your full name"
            required
          />
        </div>

        <div>
          <label htmlFor="email" className="label">
            Email <span style={{ color: "var(--error)" }}>*</span>
          </label>
          <input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="input"
            placeholder="you@example.com"
            required
            autoComplete="email"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="password" className="label">
              Password <span style={{ color: "var(--error)" }}>*</span>
            </label>
            <input
              id="password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="input"
              placeholder="••••••••"
              required
              autoComplete="new-password"
            />
          </div>
          <div>
            <label htmlFor="confirmPassword" className="label">
              Confirm <span style={{ color: "var(--error)" }}>*</span>
            </label>
            <input
              id="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              className="input"
              placeholder="••••••••"
              required
              autoComplete="new-password"
            />
          </div>
        </div>

        {/* Optional fields */}
        <div className="pt-4" style={{ borderTop: "1px dashed var(--border-default)" }}>
          <p className="text-xs mb-4 mono" style={{ color: "var(--text-muted)" }}>OPTIONAL</p>
          
          <div className="space-y-5">
            <div>
              <label htmlFor="college" className="label">College / Institution</label>
              <input
                id="college"
                type="text"
                value={formData.college}
                onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                className="input"
                placeholder="Your college or university"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="github" className="label">GitHub</label>
                <input
                  id="github"
                  type="url"
                  value={formData.github}
                  onChange={(e) => setFormData({ ...formData, github: e.target.value })}
                  className="input"
                  placeholder="https://github.com/..."
                />
              </div>
              <div>
                <label htmlFor="portfolio" className="label">Portfolio</label>
                <input
                  id="portfolio"
                  type="url"
                  value={formData.portfolio}
                  onChange={(e) => setFormData({ ...formData, portfolio: e.target.value })}
                  className="input"
                  placeholder="https://..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Areas of interest */}
        <div>
          <label className="label">
            Areas of interest <span style={{ color: "var(--error)" }}>*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {INTEREST_OPTIONS.map((interest) => (
              <button
                key={interest}
                type="button"
                onClick={() => handleInterestToggle(interest)}
                className="px-3 py-1.5 text-sm transition-colors"
                style={{
                  background: formData.interests.includes(interest)
                    ? "var(--accent-color)"
                    : "var(--bg-surface)",
                  color: formData.interests.includes(interest)
                    ? "#fff"
                    : "var(--text-secondary)",
                  border: `1px solid ${
                    formData.interests.includes(interest)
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
          <label htmlFor="motivation" className="label">
            Why do you want to join? (optional)
          </label>
          <textarea
            id="motivation"
            value={formData.motivation}
            onChange={(e) => setFormData({ ...formData, motivation: e.target.value })}
            className="input"
            rows={3}
            placeholder="What interests you about working with us?"
            style={{ resize: "vertical", minHeight: "80px" }}
          />
        </div>

        {error && (
          <p className="text-sm" style={{ color: "var(--error)" }}>{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Submitting...
            </>
          ) : (
            "Submit application"
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm" style={{ color: "var(--text-muted)" }}>
        Already have an account?{" "}
        <Link href="/login" className="font-medium link">
          Sign in
        </Link>
      </p>
    </div>
  );
}
