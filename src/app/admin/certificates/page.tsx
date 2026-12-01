export const instant = false;

import { createClient } from "@/lib/supabase/server";
import { CertificatesTable } from "@/components/admin/CertificatesTable";
import { IssueCertificateModal } from "@/components/admin/IssueCertificateModal";

export default async function CertificatesPage() {
  const supabase = await createClient();

  // Get all certificates with profile info
  const { data: certificates } = await supabase
    .from("certificates")
    .select(`
      *,
      profiles:profile_id(full_name, email)
    `)
    .order("created_at", { ascending: false });

  // Get approved interns for issuing certificates
  const { data: approvedInterns } = await supabase
    .from("profiles")
    .select("id, full_name, email")
    .in("application_status", ["approved", "active", "completed"])
    .neq("role", "admin");

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="section-label">Admin</p>
          <h1 className="text-2xl font-medium tracking-tight">Certificates</h1>
        </div>
        <IssueCertificateModal interns={approvedInterns || []} />
      </div>

      {/* Certificates table */}
      <CertificatesTable certificates={certificates || []} />
    </div>
  );
}
