"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  Award,
  ExternalLink,
  MoreVertical,
  XCircle,
  Loader2,
  Copy,
  Check,
} from "lucide-react";

interface Certificate {
  id: string;
  certificate_id: string;
  type: string;
  title: string;
  project_title: string | null;
  issue_date: string;
  participation_start: string;
  participation_end: string;
  status: string;
  created_at: string;
  profiles: {
    full_name: string;
    email: string;
  };
}

interface CertificatesTableProps {
  certificates: Certificate[];
}

export function CertificatesTable({ certificates }: CertificatesTableProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const [revoking, setRevoking] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const handleRevoke = async (id: string) => {
    const reason = prompt("Reason for revocation:");
    if (!reason) return;

    setRevoking(id);
    const supabase = createClient();
    const { error } = await supabase
      .from("certificates")
      .update({
        status: "revoked",
        revoked_at: new Date().toISOString(),
        revoked_reason: reason,
      })
      .eq("id", id);

    if (error) {
      alert("Failed to revoke certificate");
    } else {
      router.refresh();
    }
    setRevoking(null);
    setMenuOpen(null);
  };

  const handleCopyId = (certId: string) => {
    navigator.clipboard.writeText(certId);
    setCopied(certId);
    setTimeout(() => setCopied(null), 2000);
  };

  const getVerifyUrl = (certId: string) => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/verify?id=${certId}`;
    }
    return `/verify?id=${certId}`;
  };

  if (certificates.length === 0) {
    return (
      <div
        className="p-12 text-center"
        style={{ background: "var(--bg-surface)", border: "1px dashed var(--border-default)" }}
      >
        <Award className="w-12 h-12 mx-auto mb-4" style={{ color: "var(--text-muted)" }} />
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          No certificates issued yet. Issue a certificate to an approved intern.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white" style={{ border: "1px solid var(--border-default)" }}>
      <div className="divide-y" style={{ borderColor: "var(--border-default)" }}>
        {certificates.map((cert) => (
          <div key={cert.id} className="p-4 flex items-center gap-4">
            {/* Status icon */}
            <div
              className="w-10 h-10 flex items-center justify-center shrink-0"
              style={{
                background: cert.status === "active" ? "#dcfce7" : "#fee2e2",
              }}
            >
              <Award
                className="w-5 h-5"
                style={{
                  color: cert.status === "active" ? "var(--success)" : "var(--error)",
                }}
              />
            </div>

            {/* Certificate info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-medium text-sm">{cert.title}</p>
                {cert.status === "revoked" && (
                  <span
                    className="text-[10px] px-1.5 py-0.5"
                    style={{ background: "#fee2e2", color: "var(--error)" }}
                  >
                    REVOKED
                  </span>
                )}
              </div>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                {cert.profiles.full_name} • {cert.profiles.email}
              </p>
            </div>

            {/* Certificate ID */}
            <div className="hidden md:flex items-center gap-1">
              <code
                className="text-xs px-2 py-1"
                style={{ background: "var(--bg-surface)", fontFamily: "var(--font-mono)" }}
              >
                {cert.certificate_id}
              </code>
              <button
                onClick={() => handleCopyId(cert.certificate_id)}
                className="p-1 hover:bg-gray-100"
                title="Copy ID"
              >
                {copied === cert.certificate_id ? (
                  <Check className="w-3 h-3" style={{ color: "var(--success)" }} />
                ) : (
                  <Copy className="w-3 h-3" style={{ color: "var(--text-muted)" }} />
                )}
              </button>
            </div>

            {/* Issue date */}
            <div className="hidden lg:block text-xs" style={{ color: "var(--text-muted)" }}>
              {new Date(cert.issue_date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </div>

            {/* Actions menu */}
            <div className="relative">
              <button
                onClick={() => setMenuOpen(menuOpen === cert.id ? null : cert.id)}
                className="p-2 hover:bg-gray-100 transition-colors"
              >
                <MoreVertical className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
              </button>

              {menuOpen === cert.id && (
                <div
                  className="absolute right-0 top-full mt-1 w-48 py-1 bg-white shadow-lg z-10"
                  style={{ border: "1px solid var(--border-default)" }}
                >
                  <a
                    href={getVerifyUrl(cert.certificate_id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full px-4 py-2 text-sm text-left hover:bg-gray-50 flex items-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    View Certificate
                  </a>
                  {cert.status === "active" && (
                    <button
                      onClick={() => handleRevoke(cert.id)}
                      disabled={revoking === cert.id}
                      className="w-full px-4 py-2 text-sm text-left hover:bg-gray-50 flex items-center gap-2"
                      style={{ color: "var(--error)" }}
                    >
                      {revoking === cert.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <XCircle className="w-4 h-4" />
                      )}
                      Revoke
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
