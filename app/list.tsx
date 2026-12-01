import Link from "next/link";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function TicketsPage() {
  const tickets = await db.ticket.findMany({
    orderBy: [{ priority: "asc" }, { createdAt: "desc" }],
  });
  const now = new Date();

  return (
    <main className="mx-auto max-w-4xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Incidents</h1>
        <Link
          href="/tickets/new"
          className="rounded bg-blue-600 px-4 py-2 text-white"
        >
          New ticket
        </Link>
      </div>

      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b">
            <th className="p-2">Number</th>
            <th className="p-2">Title</th>
            <th className="p-2">Priority</th>
            <th className="p-2">Status</th>
            <th className="p-2">SLA due</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((t) => {
            const open = t.status !== "Resolved" && t.status !== "Closed";
            const breached = open && t.slaDueAt < now;
            return (
              <tr key={t.id} className="border-b">
                <td className="p-2">INC{String(t.number).padStart(5, "0")}</td>
                <td className="p-2">{t.title}</td>
                <td className="p-2">P{t.priority}</td>
                <td className="p-2">{t.status}</td>
                <td className="p-2">
                  {t.slaDueAt.toLocaleString()}
                  {breached && (
                    <span className="ml-2 rounded bg-red-600 px-2 py-0.5 text-xs text-white">
                      SLA breached
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {tickets.length === 0 && <p className="mt-6">No tickets yet.</p>}
    </main>
  );
}