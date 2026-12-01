export const instant = false;

import { createClient } from "@/lib/supabase/server";
import { Plus } from "lucide-react";
import { CohortsTable } from "@/components/admin/CohortsTable";
import { CreateCohortModal } from "@/components/admin/CreateCohortModal";

export default async function CohortsPage() {
  const supabase = await createClient();

  const { data: cohorts } = await supabase
    .from("cohorts")
    .select(`
      *,
      enrollments:enrollments(count)
    `)
    .order("start_date", { ascending: false });

  const cohortsWithCount = cohorts?.map((c) => ({
    ...c,
    enrolled_count: c.enrollments?.[0]?.count || 0,
  })) || [];

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="section-label">Admin</p>
          <h1 className="text-2xl font-medium tracking-tight">Cohorts</h1>
        </div>
        <CreateCohortModal />
      </div>

      {/* Cohorts table */}
      <CohortsTable cohorts={cohortsWithCount} />
    </div>
  );
}
