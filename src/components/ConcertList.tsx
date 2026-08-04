"use client";

import {
  Concert,
  COST_CATEGORIES,
  costPerHour,
  formatDate,
  formatMoney,
  formatNumber,
  funPointsPer100,
  toNum,
  totalCost,
} from "@/lib/concerts";

export function ConcertList({ concerts }: { concerts: Concert[] }) {
  if (concerts.length === 0) {
    return (
      <div className="card border border-dashed border-base-300 bg-base-100">
        <div className="card-body items-center py-14 text-center">
          <h2 className="card-title">No concerts logged yet</h2>
          <p className="max-w-md text-base-content/70">
            No concerts logged yet. Add your first concert to start seeing your
            dashboard.
          </p>
          <a href="/add" className="btn btn-primary mt-2">
            Add a concert
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {concerts.map((c) => {
        const total = totalCost(c);
        const cph = costPerHour(c);
        const fpp = funPointsPer100(c);
        const topCats = COST_CATEGORIES.map((cat) => ({
          label: cat.label,
          amount: toNum(c[cat.key]),
        }))
          .filter((x) => x.amount > 0)
          .sort((a, b) => b.amount - a.amount)
          .slice(0, 4);

        return (
          <article
            key={c.id}
            className="card border border-base-300/60 bg-base-100 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="card-body gap-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="card-title text-xl">{c.concert_name}</h2>
                  <p className="font-medium text-primary">{c.artist}</p>
                  <p className="text-sm text-base-content/70">
                    {c.venue} · {c.city}, {c.state}
                  </p>
                  <p className="text-sm text-base-content/60">
                    {formatDate(c.concert_date)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <StatPill label="Total" value={formatMoney(total)} />
                  <StatPill label="Fun" value={`${c.fun_rating}/10`} />
                  <StatPill
                    label="Cost/hour"
                    value={cph == null ? "—" : formatMoney(cph)}
                  />
                  <StatPill
                    label="Fun pts / $100"
                    value={fpp == null ? "—" : formatNumber(fpp, 2)}
                  />
                </div>
              </div>

              {topCats.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-base-content/50">
                    Main cost categories
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {topCats.map((cat) => (
                      <span key={cat.label} className="badge badge-outline">
                        {cat.label}: {formatMoney(cat.amount)}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {c.notes && (
                <p className="rounded-box bg-base-200/70 p-3 text-sm text-base-content/80">
                  {c.notes}
                </p>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-box bg-base-200 px-3 py-2 text-right">
      <p className="text-[0.65rem] uppercase tracking-wide text-base-content/50">
        {label}
      </p>
      <p className="font-semibold tabular-nums">{value}</p>
    </div>
  );
}
