import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { PRIORITY_LABELS, isSlaBreached, type Priority } from "@/lib/sla";
import TicketControls from "./ticket-controls";

export const dynamic = "force-dynamic";

export default async function TicketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const ticket = await db.ticket.findUnique({
    where: { id },
    include: { notes: { orderBy: { createdAt: "desc" } } },
  });
  if (!ticket) notFound();

  const breached = isSlaBreached(ticket.slaDueAt, ticket.status);

  return (
    <main className="mx-auto max-w-3xl p-6">
      <Link href="/" className="text-sm text-gray-600 underline">
        Back to tickets
      </Link>

      <h1 className="mt-4 text-2xl font-semibold">
        #{ticket.number} {ticket.title}
      </h1>

      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
        <dt className="text-gray-500">Priority</dt>
        <dd>
          P{ticket.priority} {PRIORITY_LABELS[ticket.priority as Priority]}
        </dd>
        <dt className="text-gray-500">Status</dt>
        <dd>{ticket.status}</dd>
        <dt className="text-gray-500">Impact / Urgency</dt>
        <dd>
          {ticket.impact} / {ticket.urgency}
        </dd>
        <dt className="text-gray-500">Category</dt>
        <dd>{ticket.category ?? "-"}</dd>
        <dt className="text-gray-500">Created by</dt>
        <dd>{ticket.createdBy}</dd>
        <dt className="text-gray-500">Assigned to</dt>
        <dd>{ticket.assignedTo ?? "Unassigned"}</dd>
        <dt className="text-gray-500">Created</dt>
        <dd>{ticket.createdAt.toLocaleString()}</dd>
        <dt className="text-gray-500">SLA due</dt>
        <dd className={breached ? "font-semibold text-red-600" : ""}>
          {ticket.slaDueAt.toLocaleString()} {breached ? "(Breached)" : ""}
        </dd>
      </dl>

      <h2 className="mt-6 font-medium">Description</h2>
      <p className="mt-1 whitespace-pre-wrap text-sm">{ticket.description}</p>

      {ticket.resolutionNotes && (
        <>
          <h2 className="mt-6 font-medium">Resolution notes</h2>
          <p className="mt-1 whitespace-pre-wrap text-sm">{ticket.resolutionNotes}</p>
        </>
      )}

      <TicketControls
        ticketId={ticket.id}
        status={ticket.status}
        assignedTo={ticket.assignedTo ?? ""}
      />

      <h2 className="mt-8 font-medium">Work notes</h2>
      {ticket.notes.length === 0 ? (
        <p className="mt-1 text-sm text-gray-500">No notes yet.</p>
      ) : (
        <ul className="mt-2 space-y-3">
          {ticket.notes.map((n) => (
            <li key={n.id} className="rounded border p-3 text-sm">
              <div className="mb-1 text-xs text-gray-500">
                {n.author} - {n.createdAt.toLocaleString()}
              </div>
              <div className="whitespace-pre-wrap">{n.body}</div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}