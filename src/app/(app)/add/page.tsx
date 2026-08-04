import { AddConcertForm } from "@/components/AddConcertForm";

export default function AddConcertPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold">Add concert</h2>
        <p className="text-sm text-base-content/70">
          Log the show and every cost so you can see the real total.
        </p>
      </div>
      <AddConcertForm />
    </div>
  );
}
