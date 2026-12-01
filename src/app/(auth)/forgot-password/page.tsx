"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Loader2, ArrowLeft, Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setSent(true);
    setLoading(false);
  };

  if (sent) {
    return (
      <div className="text-center py-8">
        <div
          className="w-16 h-16 mx-auto mb-6 flex items-center justify-center"
          style={{ background: "var(--bg-surface)", border: "1px dashed var(--border-default)" }}
        >
          <Mail className="w-8 h-8" style={{ color: "var(--accent-color)" }} />
        </div>
        <h1 className="text-2xl font-medium tracking-tight mb-3">Check your email</h1>
        <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>
          We sent a password reset link to <span className="font-medium">{email}</span>
        </p>
        <Link href="/login" className="btn-secondary">
          <ArrowLeft className="w-4 h-4" />
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <p className="section-label">Intern Portal</p>
        <h1 className="text-2xl font-medium tracking-tight">Reset password</h1>
        <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
          Enter your email and we will send you a reset link.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`input ${error ? "input-error" : ""}`}
            placeholder="you@example.com"
            required
            autoComplete="email"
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
              Sending...
            </>
          ) : (
            "Send reset link"
          )}
        </button>
      </form>

      <p className="mt-6 text-center">
        <Link href="/login" className="text-sm font-medium link inline-flex items-center gap-1">
          <ArrowLeft className="w-3 h-3" />
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
