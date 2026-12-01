"use client";

import { useState } from "react";
import { addWorkNote, updateTicketStatus } from "@/app/actions/ticket-updates";
import { STATUSES } from "@/lib/sla";

export default function TicketControls({
  ticketId,
  status,
  assignedTo,
}: {
  ticketId: string;
  status: string;
  assignedTo: string;
}) {
  const [newStatus, setNewStatus] = useState(status);
  const [assignee, setAssignee] = useState(assignedTo);
  const [resolution, setResolution] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [author, setAuthor] = useState("");
  const [body, setBody] = useState("");
  const [noteMsg, setNoteMsg] = useState<string | null>(null);

  const field = "w-full rounded border p-2 text-sm";

  async function saveStatus(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);
    const res = await updateTicketStatus(ticketId, newStatus, resolution, assignee);
    setStatusMsg(res.ok ? "Saved." : res.error);
    if (res.ok) setResolution("");
  }

  async function saveNote(e: React.FormEvent) {
    e.preventDefault();
    setNoteMsg(null);
    const res = await addWorkNote(ticketId, author, body);
    if (res.ok) {
      setBody("");
      setNoteMsg("Note added.");
    } else {
      setNoteMsg(res.error);
    }
  }

  return (
    <div className="mt-8 grid gap-8 md:grid-cols-2">
      <form onSubmit={saveStatus} className="space-y-3">
        <h2 className="font-medium">Update ticket</h2>
        <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className={field}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <input
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
          placeholder="Assigned to"
          className={field}
        />
        {newStatus === "Resolved" && (
          <textarea
            value={resolution}
            onChange={(e) => setResolution(e.target.value)}
            placeholder="Resolution notes (required)"
            rows={3}
            className={field}
          />
        )}
        <button className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">
          Save
        </button>
        {statusMsg && <p className="text-sm">{statusMsg}</p>}
      </form>

      <form onSubmit={saveNote} className="space-y-3">
        <h2 className="font-medium">Add work note</h2>
        <input
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Your name"
          className={field}
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="What did you do or find?"
          rows={3}
          className={field}
        />
        <button className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">
          Add note
        </button>
        {noteMsg && <p className="text-sm">{noteMsg}</p>}
      </form>
    </div>
  );
}