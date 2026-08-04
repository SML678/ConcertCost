export type Concert = {
  id: string;
  user_id: string;
  concert_name: string;
  artist: string;
  venue: string;
  city: string;
  state: string;
  concert_date: string;
  distance_from_home: number;
  hours_at_event: number;
  ticket_cost: number;
  ticket_fees: number;
  parking_cost: number;
  food_drink_cost: number;
  merchandise_cost: number;
  lodging_cost: number;
  travel_cost: number;
  other_cost: number;
  fun_rating: number;
  notes: string | null;
  created_at: string;
};

export function toNum(value: number | string | null | undefined): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function totalCost(
  c: Pick<
    Concert,
    | "ticket_cost"
    | "ticket_fees"
    | "parking_cost"
    | "food_drink_cost"
    | "merchandise_cost"
    | "lodging_cost"
    | "travel_cost"
    | "other_cost"
  >
): number {
  return (
    toNum(c.ticket_cost) +
    toNum(c.ticket_fees) +
    toNum(c.parking_cost) +
    toNum(c.food_drink_cost) +
    toNum(c.merchandise_cost) +
    toNum(c.lodging_cost) +
    toNum(c.travel_cost) +
    toNum(c.other_cost)
  );
}

export function costPerHour(c: Concert): number | null {
  const hours = toNum(c.hours_at_event);
  if (hours <= 0) return null;
  return totalCost(c) / hours;
}

/** Fun Points per $100 = (fun rating / total cost) * 100 */
export function funPointsPer100(c: Concert): number | null {
  const cost = totalCost(c);
  if (cost <= 0) return null;
  return (toNum(c.fun_rating) / cost) * 100;
}

export function formatMoney(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatNumber(value: number, digits = 1): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatDate(iso: string): string {
  const d = new Date(iso.includes("T") ? iso : `${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export const COST_CATEGORIES = [
  { key: "ticket_cost" as const, label: "Tickets" },
  { key: "ticket_fees" as const, label: "Fees" },
  { key: "parking_cost" as const, label: "Parking" },
  { key: "food_drink_cost" as const, label: "Food & drink" },
  { key: "merchandise_cost" as const, label: "Merch" },
  { key: "lodging_cost" as const, label: "Lodging" },
  { key: "travel_cost" as const, label: "Travel/gas" },
  { key: "other_cost" as const, label: "Other" },
];
