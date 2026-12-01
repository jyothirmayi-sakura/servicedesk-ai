"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";

export const STATUSES = ["New", "In Progress", "On Hold", "Resolved", "Closed"] as const;
export type Status = (typeof STATUSES)[number];

export type ActionResult = { ok: true } | { ok: false; error: string };

export async function addWorkNote(
  ticketId: string,
  author: string,
  body: string
): Promise<ActionResult> {
  const a = author?.trim();
  const b = body?.trim();
  if (!a) return { ok: false, error: "Your name is required." };
  if (!b) return { ok: false, error: "Note cannot be empty." };

  try {
    await db.workNote.create({ data: { ticketId, author: a, body: b } });
    revalidatePath(`/tickets/${ticketId}`);
    return { ok: true };
  } catch (err) {
    console.error("addWorkNote failed:", err);
    return { ok: false, error: "Could not save the note." };
  }
}

export async function updateTicketStatus(
  ticketId: string,
  status: string,
  resolutionNotes?: string,
  assignedTo?: string
): Promise<ActionResult> {
  if (!STATUSES.includes(status as Status)) {
    return { ok: false, error: "Invalid status." };
  }
  const notes = resolutionNotes?.trim();
  if (status === "Resolved" && !notes) {
    return { ok: false, error: "Resolution notes are required to resolve a ticket." };
  }

  try {
    await db.ticket.update({
      where: { id: ticketId },
      data: {
        status,
        ...(notes ? { resolutionNotes: notes } : {}),
        ...(assignedTo !== undefined ? { assignedTo: assignedTo.trim() || null } : {}),
      },
    });
    revalidatePath(`/tickets/${ticketId}`);
    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    console.error("updateTicketStatus failed:", err);
    return { ok: false, error: "Could not update the ticket." };
  }
}