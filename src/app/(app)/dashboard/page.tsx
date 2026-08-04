import { DashboardView } from "@/components/DashboardView";
import { createClient } from "@/lib/supabase/server";
import type { Concert } from "@/lib/concerts";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("concerts")
    .select("*")
    .order("concert_date", { ascending: false });

  const concerts = (data ?? []) as Concert[];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold">Dashboard</h2>
        <p className="text-sm text-base-content/70">
          Snapshot of your shows, spending, and fun-per-dollar.
        </p>
      </div>
      {error && (
        <div className="alert alert-error">
          <span>Could not load concerts: {error.message}</span>
        </div>
      )}
      <DashboardView concerts={concerts} />
    </div>
  );
}
