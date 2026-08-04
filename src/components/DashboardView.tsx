"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Concert,
  COST_CATEGORIES,
  formatMoney,
  formatNumber,
  funPointsPer100,
  toNum,
  totalCost,
} from "@/lib/concerts";

const CHART_COLORS = [
  "#6366f1",
  "#22c55e",
  "#f59e0b",
  "#ef4444",
  "#06b6d4",
  "#a855f7",
  "#ec4899",
  "#84cc16",
];

export function DashboardView({ concerts }: { concerts: Concert[] }) {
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

  const enriched = concerts.map((c) => ({
    ...c,
    total: totalCost(c),
    funPer100: funPointsPer100(c),
  }));

  const totalSpent = enriched.reduce((s, c) => s + c.total, 0);
  const avgCost = totalSpent / enriched.length;
  const avgFun =
    enriched.reduce((s, c) => s + toNum(c.fun_rating), 0) / enriched.length;

  const hoursEntries = enriched.filter((c) => toNum(c.hours_at_event) > 0);
  const avgCostPerHour =
    hoursEntries.length === 0
      ? null
      : hoursEntries.reduce(
          (s, c) => s + c.total / toNum(c.hours_at_event),
          0
        ) / hoursEntries.length;

  const withValue = enriched.filter((c) => c.funPer100 != null);
  const bestValue =
    withValue.length === 0
      ? null
      : withValue.reduce((best, c) =>
          (c.funPer100 as number) > (best.funPer100 as number) ? c : best
        );

  const mostExpensive = enriched.reduce((best, c) =>
    c.total > best.total ? c : best
  );
  const highestFun = enriched.reduce((best, c) =>
    toNum(c.fun_rating) > toNum(best.fun_rating) ? c : best
  );

  const categorySpend = COST_CATEGORIES.map((cat, i) => ({
    name: cat.label,
    value: enriched.reduce((s, c) => s + toNum(c[cat.key]), 0),
    fill: CHART_COLORS[i % CHART_COLORS.length],
  })).filter((x) => x.value > 0);

  const barByConcert = enriched.map((c) => ({
    name: truncate(c.concert_name, 16),
    total: Math.round(c.total * 100) / 100,
    fun: toNum(c.fun_rating),
    funPer100: c.funPer100 == null ? 0 : Math.round(c.funPer100 * 100) / 100,
  }));

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total concerts" value={String(enriched.length)} />
        <StatCard label="Total spent" value={formatMoney(totalSpent)} />
        <StatCard label="Avg cost / concert" value={formatMoney(avgCost)} />
        <StatCard
          label="Average fun rating"
          value={`${formatNumber(avgFun, 1)} / 10`}
        />
        <StatCard
          label="Avg cost per hour"
          value={avgCostPerHour == null ? "—" : formatMoney(avgCostPerHour)}
        />
        <StatCard
          label="Best value concert"
          value={bestValue?.concert_name ?? "—"}
          hint={
            bestValue?.funPer100 != null
              ? `${formatNumber(bestValue.funPer100, 2)} fun pts / $100`
              : undefined
          }
        />
        <StatCard
          label="Most expensive"
          value={mostExpensive.concert_name}
          hint={formatMoney(mostExpensive.total)}
        />
        <StatCard
          label="Highest fun rating"
          value={highestFun.concert_name}
          hint={`${highestFun.fun_rating}/10`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Spending by cost category">
          {categorySpend.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={categorySpend}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={95}
                  label={({ name, percent }) =>
                    `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                  }
                >
                  {categorySpend.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatMoney(Number(v))} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Total cost by concert">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={barByConcert} margin={{ left: 8, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => formatMoney(Number(v))} />
              <Bar dataKey="total" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Fun rating by concert">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={barByConcert} margin={{ left: 8, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 10]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="fun" fill="#22c55e" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Fun Points per $100 by concert">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={barByConcert} margin={{ left: 8, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => formatNumber(Number(v), 2)} />
              <Bar dataKey="funPer100" fill="#f59e0b" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="stat rounded-box border border-base-300/60 bg-base-100 p-4 shadow-sm">
      <div className="stat-title text-xs">{label}</div>
      <div className="stat-value break-words text-lg leading-snug whitespace-normal sm:text-xl">
        {value}
      </div>
      {hint && <div className="stat-desc">{hint}</div>}
    </div>
  );
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card border border-base-300/60 bg-base-100 shadow-sm">
      <div className="card-body">
        <h3 className="card-title text-base">{title}</h3>
        <div className="min-h-[280px] w-full">{children}</div>
      </div>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="flex h-[280px] items-center justify-center text-sm text-base-content/50">
      No spending data yet.
    </div>
  );
}

function truncate(s: string, n: number) {
  return s.length > n ? `${s.slice(0, n - 1)}…` : s;
}
