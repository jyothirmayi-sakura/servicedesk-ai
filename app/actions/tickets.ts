"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { calculatePriority, calculateSlaDueAt, type Level } from "@/lib/sla";

export type CreateTicketInput = {
  title: string;
  description: string;
  impact: number; // 1 = High, 2 = Medium, 3 = Low
  urgency: number; // 1 = High, 2 = Medium, 3 = Low
  createdBy: string;
  category?: string;
};

export type CreateTicketResult =
  | { ok: true; ticket: { id: string; number: number; priority: number; slaDueAt: Date } }
  | { ok: false; error: string };

function isLevel(n: number): n is Level {
  return n === 1 || n === 2 || n === 3;
}

export async function createTicket(input: CreateTicketInput): Promise<CreateTicketResult> {
  const title = input.title?.trim();
  const description = input.description?.trim();
  const createdBy = input.createdBy?.trim();

  if (!title) return { ok: false, error: "Title is required." };
  if (!description) return { ok: false, error: "Description is required." };
  if (!createdBy) return { ok: false, error: "Creator is required." };
  if (!isLevel(input.impact)) return { ok: false, error: "Impact must be 1, 2 or 3." };
  if (!isLevel(input.urgency)) return { ok: false, error: "Urgency must be 1, 2 or 3." };

  const priority = calculatePriority(input.impact, input.urgency);
  const slaDueAt = calculateSlaDueAt(priority);

  try {
    const ticket = await db.ticket.create({
      data: {
        title,
        description,
        impact: input.impact,
        urgency: input.urgency,
        priority,
        slaDueAt,
        createdBy,
        category: input.category?.trim() || null,
      },
      select: { id: true, number: true, priority: true, slaDueAt: true },
    });

    revalidatePath("/");
    return { ok: true, ticket };
  } catch (err) {
    console.error("createTicket failed:", err);
    return { ok: false, error: "Could not save the ticket. Please try again." };
  }
}