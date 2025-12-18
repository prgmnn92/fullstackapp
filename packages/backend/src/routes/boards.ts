import { Router, Request, Response } from 'express';
import { z } from 'zod';
import {
  createBoard,
  getUserBoards,
  getBoardById,
  updateBoard,
  deleteBoard,
  shareBoardWithUser,
  removeBoardMember,
} from '../services/boardService.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// All board routes require authentication
router.use(authMiddleware);

const createBoardSchema = z.object({
  name: z.string().min(1),
  description: z.string().nullable().optional(),
});

const updateBoardSchema = z.object({
  name: z.string().min(1),
  description: z.string().nullable().optional(),
});

const shareBoardSchema = z.object({
  email: z.string().email(),
});

// GET /api/boards - List user's boards
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const boards = await getUserBoards(req.user.userId);
    res.status(200).json({ boards });
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Failed to fetch boards' });
  }
});

// POST /api/boards - Create board
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const validatedData = createBoardSchema.parse(req.body);
    const board = await createBoard(
      validatedData.name,
      validatedData.description || null,
      req.user.userId
    );
    res.status(201).json({ board });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.errors });
      return;
    }
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Failed to create board' });
  }
});

// GET /api/boards/:id - Get board details
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const boardId = parseInt(req.params.id);
    const board = await getBoardById(boardId, req.user.userId);
    res.status(200).json({ board });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'Access denied to this board') {
        res.status(403).json({ error: error.message });
        return;
      }
      res.status(404).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Failed to fetch board' });
  }
});

// PUT /api/boards/:id - Update board
router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const boardId = parseInt(req.params.id);
    const validatedData = updateBoardSchema.parse(req.body);
    const board = await updateBoard(
      boardId,
      req.user.userId,
      validatedData.name,
      validatedData.description || null
    );
    res.status(200).json({ board });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.errors });
      return;
    }
    if (error instanceof Error) {
      res.status(403).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Failed to update board' });
  }
});

// DELETE /api/boards/:id - Delete board
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const boardId = parseInt(req.params.id);
    await deleteBoard(boardId, req.user.userId);
    res.status(200).json({ success: true });
  } catch (error) {
    if (error instanceof Error) {
      res.status(403).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Failed to delete board' });
  }
});

// POST /api/boards/:id/members - Share board with user
router.post('/:id/members', async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const boardId = parseInt(req.params.id);
    const validatedData = shareBoardSchema.parse(req.body);
    const member = await shareBoardWithUser(boardId, req.user.userId, validatedData.email);
    res.status(201).json({ member });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.errors });
      return;
    }
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Failed to share board' });
  }
});

// DELETE /api/boards/:id/members/:userId - Remove board member
router.delete('/:id/members/:userId', async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const boardId = parseInt(req.params.id);
    const targetUserId = parseInt(req.params.userId);
    await removeBoardMember(boardId, req.user.userId, targetUserId);
    res.status(200).json({ success: true });
  } catch (error) {
    if (error instanceof Error) {
      res.status(403).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Failed to remove member' });
  }
});

export default router;
