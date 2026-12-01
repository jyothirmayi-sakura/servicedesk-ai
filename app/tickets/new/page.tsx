"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createTicket } from "@/app/actions/tickets";

const levels = [
  { value: 1, label: "1 - High" },
  { value: 2, label: "2 - Medium" },
  { value: 3, label: "3 - Low" },
];

export default function NewTicketPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setError(null);

    startTransition(async () => {
      const result = await createTicket({
        title: String(f.get("title")),
        description: String(f.get("description")),
        impact: Number(f.get("impact")),
        urgency: Number(f.get("urgency")),
        category: String(f.get("category") ?? ""),
        createdBy: String(f.get("createdBy") || "demo.user"),
      });

      if (result.ok) router.push("/tickets");
      else setError(result.error);
    });
  }

  return (
    <main className="mx-auto max-w-xl p-6">
      <h1 className="mb-6 text-2xl font-semibold">New Incident</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <input
          name="title"
          placeholder="Short description"
          required
          className="w-full rounded border p-2 text-black"
        />
        <textarea
          name="description"
          placeholder="What is happening?"
          required
          rows={4}
          className="w-full rounded border p-2 text-black"
        />
        <input
          name="category"
          placeholder="Category (e.g. Network, Software)"
          className="w-full rounded border p-2 text-black"
        />
        <input
          name="createdBy"
          placeholder="Your name"
          className="w-full rounded border p-2 text-black"
        />
        <div className="flex gap-4">
          {["impact", "urgency"].map((field) => (
            <label key={field} className="flex-1 capitalize">
              {field}
              <select
                name={field}
                defaultValue={2}
                className="mt-1 w-full rounded border p-2 text-black"
              >
                {levels.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        {error && <p className="text-red-500">{error}</p>}
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-blue-600 px-4 py-2 font-medium text-white disabled:opacity-50"
        >
          {pending ? "Saving..." : "Submit ticket"}
        </button>
      </form>
    </main>
  );
}