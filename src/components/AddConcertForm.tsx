"use client";

import { FormEvent, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatMoney, totalCost } from "@/lib/concerts";

const emptyForm = {
  concert_name: "",
  artist: "",
  venue: "",
  city: "",
  state: "",
  concert_date: "",
  distance_from_home: "0",
  hours_at_event: "0",
  ticket_cost: "0",
  ticket_fees: "0",
  parking_cost: "0",
  food_drink_cost: "0",
  merchandise_cost: "0",
  lodging_cost: "0",
  travel_cost: "0",
  other_cost: "0",
  fun_rating: "7",
  notes: "",
};

function num(value: string): number {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : 0;
}

export function AddConcertForm() {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const liveTotal = useMemo(
    () =>
      totalCost({
        ticket_cost: num(form.ticket_cost),
        ticket_fees: num(form.ticket_fees),
        parking_cost: num(form.parking_cost),
        food_drink_cost: num(form.food_drink_cost),
        merchandise_cost: num(form.merchandise_cost),
        lodging_cost: num(form.lodging_cost),
        travel_cost: num(form.travel_cost),
        other_cost: num(form.other_cost),
      }),
    [form]
  );

  function update(field: keyof typeof emptyForm, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("You need to be logged in to save a concert.");
      setLoading(false);
      return;
    }

    const funRating = Math.round(num(form.fun_rating));
    if (funRating < 1 || funRating > 10) {
      setError("Fun rating must be between 1 and 10.");
      setLoading(false);
      return;
    }

    const { error: insertError } = await supabase.from("concerts").insert({
      user_id: user.id,
      concert_name: form.concert_name.trim(),
      artist: form.artist.trim(),
      venue: form.venue.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      concert_date: form.concert_date,
      distance_from_home: num(form.distance_from_home),
      hours_at_event: num(form.hours_at_event),
      ticket_cost: num(form.ticket_cost),
      ticket_fees: num(form.ticket_fees),
      parking_cost: num(form.parking_cost),
      food_drink_cost: num(form.food_drink_cost),
      merchandise_cost: num(form.merchandise_cost),
      lodging_cost: num(form.lodging_cost),
      travel_cost: num(form.travel_cost),
      other_cost: num(form.other_cost),
      fun_rating: funRating,
      notes: form.notes.trim() || null,
    });

    setLoading(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setSuccess("Concert saved! Your dashboard will include these numbers.");
    setForm(emptyForm);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="card border border-base-300/50 bg-base-100 shadow-md">
        <div className="card-body">
          <h2 className="card-title text-lg">Concert details</h2>
          <p className="text-sm text-base-content/60 -mt-1">
            Who you saw, where you went, and when.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Concert name"
              value={form.concert_name}
              onChange={(v) => update("concert_name", v)}
              required
              placeholder="Summer Festival Night"
            />
            <Field
              label="Artist or band"
              value={form.artist}
              onChange={(v) => update("artist", v)}
              required
              placeholder="The Headliners"
            />
            <Field
              label="Venue"
              value={form.venue}
              onChange={(v) => update("venue", v)}
              required
              placeholder="The Pavilion"
            />
            <Field
              label="City"
              value={form.city}
              onChange={(v) => update("city", v)}
              required
              placeholder="Oxford"
            />
            <Field
              label="State"
              value={form.state}
              onChange={(v) => update("state", v)}
              required
              placeholder="MS"
            />
            <Field
              label="Concert date"
              type="date"
              value={form.concert_date}
              onChange={(v) => update("concert_date", v)}
              required
            />
            <Field
              label="Distance from home (miles)"
              type="number"
              min="0"
              step="0.1"
              value={form.distance_from_home}
              onChange={(v) => update("distance_from_home", v)}
              helper="How far you traveled — stay consistent (one-way or round-trip)."
            />
            <Field
              label="Hours at the event"
              type="number"
              min="0"
              step="0.1"
              value={form.hours_at_event}
              onChange={(v) => update("hours_at_event", v)}
              helper="Rough total time from arrival to leaving."
            />
          </div>
          <div className="form-control mt-2">
            <label className="label" htmlFor="notes">
              <span className="label-text font-medium">Notes</span>
            </label>
            <textarea
              id="notes"
              className="textarea textarea-bordered min-h-24"
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              placeholder="Optional memories, openers, friends you went with…"
            />
          </div>
        </div>
      </div>

      <div className="card border border-base-300/50 bg-base-100 shadow-md">
        <div className="card-body">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="card-title text-lg">Costs</h2>
              <p className="text-sm text-base-content/60">
                Enter dollars for each category. Zero is fine if you did not spend.
              </p>
            </div>
            <div className="rounded-box bg-primary/10 px-4 py-2 text-right">
              <p className="text-xs uppercase tracking-wide text-base-content/60">
                Total cost
              </p>
              <p className="text-2xl font-bold text-primary">
                {formatMoney(liveTotal)}
              </p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <MoneyField
              label="Ticket cost"
              value={form.ticket_cost}
              onChange={(v) => update("ticket_cost", v)}
            />
            <MoneyField
              label="Ticket fees"
              value={form.ticket_fees}
              onChange={(v) => update("ticket_fees", v)}
            />
            <MoneyField
              label="Parking cost"
              value={form.parking_cost}
              onChange={(v) => update("parking_cost", v)}
            />
            <MoneyField
              label="Food and drink cost"
              value={form.food_drink_cost}
              onChange={(v) => update("food_drink_cost", v)}
            />
            <MoneyField
              label="Merchandise cost"
              value={form.merchandise_cost}
              onChange={(v) => update("merchandise_cost", v)}
            />
            <MoneyField
              label="Hotel or lodging cost"
              value={form.lodging_cost}
              onChange={(v) => update("lodging_cost", v)}
            />
            <MoneyField
              label="Travel or gas cost"
              value={form.travel_cost}
              onChange={(v) => update("travel_cost", v)}
            />
            <MoneyField
              label="Other cost"
              value={form.other_cost}
              onChange={(v) => update("other_cost", v)}
            />
          </div>
        </div>
      </div>

      <div className="card border border-base-300/50 bg-base-100 shadow-md">
        <div className="card-body">
          <h2 className="card-title text-lg">Fun rating</h2>
          <p className="text-sm text-base-content/60 -mt-1">
            1 = Terrible Time · 10 = Best Time Ever
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              className="range range-primary flex-1"
              value={form.fun_rating}
              onChange={(e) => update("fun_rating", e.target.value)}
            />
            <div className="badge badge-primary badge-lg tabular-nums">
              {form.fun_rating}/10
            </div>
          </div>
          <div className="flex justify-between px-1 text-xs text-base-content/50">
            <span>Terrible Time</span>
            <span>Best Time Ever</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="alert alert-success">
          <span>{success}</span>
        </div>
      )}

      <button
        type="submit"
        className="btn btn-primary btn-lg w-full sm:w-auto"
        disabled={loading}
      >
        {loading ? "Saving…" : "Save concert"}
      </button>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required,
  placeholder,
  helper,
  min,
  step,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
  helper?: string;
  min?: string;
  step?: string;
}) {
  const id = label.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="form-control w-full">
      <label className="label" htmlFor={id}>
        <span className="label-text font-medium">{label}</span>
      </label>
      <input
        id={id}
        type={type}
        className="input input-bordered w-full"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        placeholder={placeholder}
        min={min}
        step={step}
      />
      {helper && (
        <label className="label">
          <span className="label-text-alt text-base-content/50">{helper}</span>
        </label>
      )}
    </div>
  );
}

function MoneyField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Field
      label={label}
      type="number"
      min="0"
      step="0.01"
      value={value}
      onChange={onChange}
    />
  );
}
