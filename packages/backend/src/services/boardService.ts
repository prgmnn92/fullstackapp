import { db } from '../db/index.js';
import { boards, boardMembers, tickets, users } from '../db/schema.js';
import { eq, and, or } from 'drizzle-orm';

export const createBoard = async (name: string, description: string | null, ownerId: number) => {
  const [board] = await db.insert(boards).values({
    name,
    description,
    ownerId,
  }).returning();

  // Add owner as a board member
  await db.insert(boardMembers).values({
    boardId: board.id,
    userId: ownerId,
    role: 'owner',
  });

  return board;
};

export const getUserBoards = async (userId: number) => {
  // Get boards where user is owner or member
  const userBoards = await db
    .select({
      id: boards.id,
      name: boards.name,
      description: boards.description,
      ownerId: boards.ownerId,
      createdAt: boards.createdAt,
      role: boardMembers.role,
    })
    .from(boards)
    .innerJoin(boardMembers, eq(boards.id, boardMembers.boardId))
    .where(eq(boardMembers.userId, userId));

  return userBoards;
};

export const getBoardById = async (boardId: number, userId: number) => {
  // Check if user has access to this board
  const [membership] = await db
    .select()
    .from(boardMembers)
    .where(and(eq(boardMembers.boardId, boardId), eq(boardMembers.userId, userId)));

  if (!membership) {
    throw new Error('Access denied to this board');
  }

  const [board] = await db.select().from(boards).where(eq(boards.id, boardId));

  if (!board) {
    throw new Error('Board not found');
  }

  // Get board members
  const members = await db
    .select({
      id: users.id,
      email: users.email,
      username: users.username,
      role: boardMembers.role,
    })
    .from(boardMembers)
    .innerJoin(users, eq(boardMembers.userId, users.id))
    .where(eq(boardMembers.boardId, boardId));

  // Get board tickets
  const boardTickets = await db
    .select({
      id: tickets.id,
      title: tickets.title,
      description: tickets.description,
      status: tickets.status,
      priority: tickets.priority,
      assignedToId: tickets.assignedToId,
      createdById: tickets.createdById,
      createdAt: tickets.createdAt,
      updatedAt: tickets.updatedAt,
      assignedTo: {
        id: users.id,
        username: users.username,
        email: users.email,
      },
    })
    .from(tickets)
    .leftJoin(users, eq(tickets.assignedToId, users.id))
    .where(eq(tickets.boardId, boardId));

  return {
    ...board,
    members,
    tickets: boardTickets,
  };
};

export const updateBoard = async (boardId: number, userId: number, name: string, description: string | null) => {
  // Check if user is owner
  const [membership] = await db
    .select()
    .from(boardMembers)
    .where(and(
      eq(boardMembers.boardId, boardId),
      eq(boardMembers.userId, userId),
      eq(boardMembers.role, 'owner')
    ));

  if (!membership) {
    throw new Error('Only board owner can update the board');
  }

  const [updatedBoard] = await db
    .update(boards)
    .set({ name, description })
    .where(eq(boards.id, boardId))
    .returning();

  return updatedBoard;
};

export const deleteBoard = async (boardId: number, userId: number) => {
  // Check if user is owner
  const [membership] = await db
    .select()
    .from(boardMembers)
    .where(and(
      eq(boardMembers.boardId, boardId),
      eq(boardMembers.userId, userId),
      eq(boardMembers.role, 'owner')
    ));

  if (!membership) {
    throw new Error('Only board owner can delete the board');
  }

  await db.delete(boards).where(eq(boards.id, boardId));
  return { success: true };
};

export const shareBoardWithUser = async (boardId: number, ownerId: number, userEmail: string) => {
  // Verify the requester is the board owner
  const [board] = await db.select().from(boards).where(eq(boards.id, boardId));

  if (!board || board.ownerId !== ownerId) {
    throw new Error('Only board owner can share the board');
  }

  // Find the user to share with
  const [targetUser] = await db.select().from(users).where(eq(users.email, userEmail));

  if (!targetUser) {
    throw new Error('User not found');
  }

  // Check if user is already a member
  const [existing] = await db
    .select()
    .from(boardMembers)
    .where(and(eq(boardMembers.boardId, boardId), eq(boardMembers.userId, targetUser.id)));

  if (existing) {
    throw new Error('User is already a board member');
  }

  // Add user as member
  const [member] = await db.insert(boardMembers).values({
    boardId,
    userId: targetUser.id,
    role: 'member',
  }).returning();

  return {
    id: targetUser.id,
    email: targetUser.email,
    username: targetUser.username,
    role: 'member',
  };
};

export const removeBoardMember = async (boardId: number, ownerId: number, targetUserId: number) => {
  // Verify the requester is the board owner
  const [board] = await db.select().from(boards).where(eq(boards.id, boardId));

  if (!board || board.ownerId !== ownerId) {
    throw new Error('Only board owner can remove members');
  }

  // Can't remove the owner
  if (targetUserId === ownerId) {
    throw new Error('Cannot remove board owner');
  }

  await db
    .delete(boardMembers)
    .where(and(eq(boardMembers.boardId, boardId), eq(boardMembers.userId, targetUserId)));

  return { success: true };
};
