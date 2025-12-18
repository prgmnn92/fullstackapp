import { Router, Request, Response } from 'express';
import { z } from 'zod';
import {
  createTicket,
  updateTicket,
  updateTicketStatus,
  assignTicket,
  deleteTicket,
} from '../services/ticketService.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// All ticket routes require authentication
router.use(authMiddleware);

const createTicketSchema = z.object({
  title: z.string().min(1),
  description: z.string().nullable().optional(),
  priority: z.enum(['low', 'medium', 'high']).optional().default('medium'),
});

const updateTicketSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
});

const updateStatusSchema = z.object({
  status: z.enum(['todo', 'in_progress', 'done']),
});

const assignTicketSchema = z.object({
  assignedToId: z.number().nullable(),
});

// POST /api/boards/:boardId/tickets - Create ticket
router.post('/boards/:boardId/tickets', async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const boardId = parseInt(req.params.boardId);
    const validatedData = createTicketSchema.parse(req.body);
    const ticket = await createTicket(
      boardId,
      req.user.userId,
      validatedData.title,
      validatedData.description || null,
      validatedData.priority
    );
    res.status(201).json({ ticket });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.errors });
      return;
    }
    if (error instanceof Error) {
      res.status(403).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Failed to create ticket' });
  }
});

// PUT /api/tickets/:id - Update ticket
router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const ticketId = parseInt(req.params.id);
    const validatedData = updateTicketSchema.parse(req.body);
    const ticket = await updateTicket(ticketId, req.user.userId, validatedData);
    res.status(200).json({ ticket });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.errors });
      return;
    }
    if (error instanceof Error) {
      res.status(403).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Failed to update ticket' });
  }
});

// PATCH /api/tickets/:id/status - Update ticket status
router.patch('/:id/status', async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const ticketId = parseInt(req.params.id);
    const validatedData = updateStatusSchema.parse(req.body);
    const ticket = await updateTicketStatus(ticketId, req.user.userId, validatedData.status);
    res.status(200).json({ ticket });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.errors });
      return;
    }
    if (error instanceof Error) {
      res.status(403).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Failed to update ticket status' });
  }
});

// PATCH /api/tickets/:id/assign - Assign ticket
router.patch('/:id/assign', async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const ticketId = parseInt(req.params.id);
    const validatedData = assignTicketSchema.parse(req.body);
    const ticket = await assignTicket(ticketId, req.user.userId, validatedData.assignedToId);
    res.status(200).json({ ticket });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.errors });
      return;
    }
    if (error instanceof Error) {
      res.status(403).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Failed to assign ticket' });
  }
});

// DELETE /api/tickets/:id - Delete ticket
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const ticketId = parseInt(req.params.id);
    await deleteTicket(ticketId, req.user.userId);
    res.status(200).json({ success: true });
  } catch (error) {
    if (error instanceof Error) {
      res.status(403).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Failed to delete ticket' });
  }
});

export default router;
