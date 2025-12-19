import { db } from '../db/index.js';
import { tickets, boardMembers } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';

export const createTicket = async (
  boardId: number,
  userId: number,
  title: string,
  description: string | null,
  priority: string
) => {
  // Verify user has access to board
  const [membership] = await db
    .select()
    .from(boardMembers)
    .where(and(eq(boardMembers.boardId, boardId), eq(boardMembers.userId, userId)));

  if (!membership) {
    throw new Error('Access denied to this board');
  }

  const [ticket] = await db.insert(tickets).values({
    boardId,
    title,
    description,
    status: 'todo',
    priority,
    createdById: userId,
  }).returning();

  return ticket;
};

export const updateTicket = async (
  ticketId: number,
  userId: number,
  data: {
    title?: string;
    description?: string | null;
    priority?: string;
  }
) => {
  // Get ticket and verify access
  const [ticket] = await db.select().from(tickets).where(eq(tickets.id, ticketId));

  if (!ticket) {
    throw new Error('Ticket not found');
  }

  const [membership] = await db
    .select()
    .from(boardMembers)
    .where(and(eq(boardMembers.boardId, ticket.boardId), eq(boardMembers.userId, userId)));

  if (!membership) {
    throw new Error('Access denied to this ticket');
  }

  const [updatedTicket] = await db
    .update(tickets)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(tickets.id, ticketId))
    .returning();

  return updatedTicket;
};

export const updateTicketStatus = async (ticketId: number, userId: number, status: string) => {
  // Get ticket and verify access
  const [ticket] = await db.select().from(tickets).where(eq(tickets.id, ticketId));

  if (!ticket) {
    throw new Error('Ticket not found');
  }

  const [membership] = await db
    .select()
    .from(boardMembers)
    .where(and(eq(boardMembers.boardId, ticket.boardId), eq(boardMembers.userId, userId)));

  if (!membership) {
    throw new Error('Access denied to this ticket');
  }

  const [updatedTicket] = await db
    .update(tickets)
    .set({
      status,
      updatedAt: new Date(),
    })
    .where(eq(tickets.id, ticketId))
    .returning();

  return updatedTicket;
};

export const assignTicket = async (ticketId: number, userId: number, assignedToId: number | null) => {
  // Get ticket and verify access
  const [ticket] = await db.select().from(tickets).where(eq(tickets.id, ticketId));

  if (!ticket) {
    throw new Error('Ticket not found');
  }

  const [membership] = await db
    .select()
    .from(boardMembers)
    .where(and(eq(boardMembers.boardId, ticket.boardId), eq(boardMembers.userId, userId)));

  if (!membership) {
    throw new Error('Access denied to this ticket');
  }

  // If assigning to someone, verify they have access to the board
  if (assignedToId) {
    const [targetMembership] = await db
      .select()
      .from(boardMembers)
      .where(and(eq(boardMembers.boardId, ticket.boardId), eq(boardMembers.userId, assignedToId)));

    if (!targetMembership) {
      throw new Error('Cannot assign to user who is not a board member');
    }
  }

  const [updatedTicket] = await db
    .update(tickets)
    .set({
      assignedToId,
      updatedAt: new Date(),
    })
    .where(eq(tickets.id, ticketId))
    .returning();

  return updatedTicket;
};

export const deleteTicket = async (ticketId: number, userId: number) => {
  // Get ticket and verify access
  const [ticket] = await db.select().from(tickets).where(eq(tickets.id, ticketId));

  if (!ticket) {
    throw new Error('Ticket not found');
  }

  const [membership] = await db
    .select()
    .from(boardMembers)
    .where(and(eq(boardMembers.boardId, ticket.boardId), eq(boardMembers.userId, userId)));

  if (!membership) {
    throw new Error('Access denied to this ticket');
  }

  await db.delete(tickets).where(eq(tickets.id, ticketId));
  return { success: true };
};
