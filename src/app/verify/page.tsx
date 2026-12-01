"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Search, CheckCircle2, XCircle, Award, Loader2 } from "lucide-react";

interface Certificate {
  id: string;
  certificate_id: string;
  type: string;
  title: string;
  project_title: string | null;
  description: string | null;
  issue_date: string;
  participation_start: string;
  participation_end: string;
  signatory_name: string;
  signatory_title: string;
  status: string;
  profiles: {
    full_name: string;
  };
}

export default function VerifyPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ found: boolean; certificate?: Certificate } | null>(null);
  const [year, setYear] = useState(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setResult(null);

    const supabase = createClient();
    const { data, error } = await supabase
      .from("certificates")
      .select("*, profiles(full_name)")
      .eq("certificate_id", query.trim().toUpperCase())
      .single();

    if (error || !data) {
      setResult({ found: false });
    } else {
      setResult({ found: true, certificate: data as Certificate });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b" style={{ borderColor: "var(--border-default)" }}>
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div
              className="w-6 h-6 flex items-center justify-center text-white text-xs font-bold"
              style={{ background: "var(--accent-color)" }}
            >
              A
            </div>
            <span className="text-sm font-semibold tracking-tight">Autoikigai</span>
          </Link>
          <Link href="/login" className="btn-ghost text-sm">
            Sign in
          </Link>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-lg">
          <div className="text-center mb-8">
            <div
              className="w-16 h-16 mx-auto mb-6 flex items-center justify-center"
              style={{ background: "var(--bg-surface)", border: "1px dashed var(--border-default)" }}
            >
              <Award className="w-8 h-8" style={{ color: "var(--accent-color)" }} />
            </div>
            <h1 className="text-2xl font-medium tracking-tight">Verify Certificate</h1>
            <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
              Enter a certificate ID to verify its authenticity
            </p>
          </div>

          {/* Search form */}
          <form onSubmit={handleSearch} className="mb-8">
            <div className="flex gap-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="input flex-1"
                placeholder="e.g., AIKI-2026-0001"
                style={{ fontFamily: "var(--font-mono)" }}
              />
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
              </button>
            </div>
          </form>

          {/* Result */}
          {result && (
            <div
              className="p-6"
              style={{
                background: result.found ? "#dcfce7" : "#fee2e2",
                border: `1px solid ${result.found ? "#86efac" : "#fca5a5"}`,
              }}
            >
              {result.found && result.certificate ? (
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <CheckCircle2 className="w-6 h-6" style={{ color: "var(--success)" }} />
                    <div>
                      <p className="font-medium" style={{ color: "var(--success)" }}>
                        Valid Certificate
                      </p>
                      <p className="text-xs mono" style={{ color: "var(--text-muted)" }}>
                        {result.certificate.certificate_id}
                      </p>
                    </div>
                  </div>

                  <div
                    className="space-y-3 pt-4"
                    style={{ borderTop: "1px dashed var(--border-default)" }}
                  >
                    <div>
                      <p className="text-xs mono" style={{ color: "var(--text-muted)" }}>
                        RECIPIENT
                      </p>
                      <p className="font-medium">{result.certificate.profiles.full_name}</p>
                    </div>

                    <div>
                      <p className="text-xs mono" style={{ color: "var(--text-muted)" }}>
                        CERTIFICATE
                      </p>
                      <p className="font-medium">{result.certificate.title}</p>
                      {result.certificate.project_title && (
                        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                          Project: {result.certificate.project_title}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs mono" style={{ color: "var(--text-muted)" }}>
                          ISSUED
                        </p>
                        <p className="text-sm">
                          {new Date(result.certificate.issue_date).toLocaleDateString("en-US", {
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs mono" style={{ color: "var(--text-muted)" }}>
                          DURATION
                        </p>
                        <p className="text-sm">
                          {new Date(result.certificate.participation_start).toLocaleDateString(
                            "en-US",
                            { month: "short", year: "numeric" }
                          )}{" "}
                          –{" "}
                          {new Date(result.certificate.participation_end).toLocaleDateString(
                            "en-US",
                            { month: "short", year: "numeric" }
                          )}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs mono" style={{ color: "var(--text-muted)" }}>
                        SIGNED BY
                      </p>
                      <p className="text-sm">
                        {result.certificate.signatory_name},{" "}
                        <span style={{ color: "var(--text-muted)" }}>
                          {result.certificate.signatory_title}
                        </span>
                      </p>
                    </div>

                    {result.certificate.status === "revoked" && (
                      <div
                        className="mt-4 p-3"
                        style={{ background: "#fee2e2", border: "1px solid #fca5a5" }}
                      >
                        <p className="text-sm font-medium" style={{ color: "var(--error)" }}>
                          This certificate has been revoked
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <XCircle className="w-6 h-6" style={{ color: "var(--error)" }} />
                  <div>
                    <p className="font-medium" style={{ color: "var(--error)" }}>
                      Certificate Not Found
                    </p>
                    <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                      No certificate exists with this ID
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Info */}
          <p className="mt-8 text-center text-xs" style={{ color: "var(--text-muted)" }}>
            Certificate IDs follow the format AIKI-YYYY-NNNN
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t py-6 px-6" style={{ borderColor: "var(--border-default)" }}>
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            &copy; {year} Autoikigai. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
