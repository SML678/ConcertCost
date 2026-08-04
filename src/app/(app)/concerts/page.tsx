import { ConcertList } from "@/components/ConcertList";
import { createClient } from "@/lib/supabase/server";
import type { Concert } from "@/lib/concerts";

export default async function ConcertsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("concerts")
    .select("*")
    .order("concert_date", { ascending: false });

  const concerts = (data ?? []) as Concert[];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold">My concerts</h2>
        <p className="text-sm text-base-content/70">
          Every show you&apos;ve logged, with cost and fun scores.
        </p>
      </div>
      {error && (
        <div className="alert alert-error">
          <span>Could not load concerts: {error.message}</span>
        </div>
      )}
      <ConcertList concerts={concerts} />
    </div>
  );
}
