import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../middleware/auth.js';
import { adminAuthMiddleware } from '../middleware/adminAuth.js';
import * as testService from '../services/testService.js';

const router = Router();

// ============================================================================
// Validation Schemas
// ============================================================================

const createTestSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  timePerQuestion: z.number().int().min(10).max(600),
  questions: z.array(z.object({
    questionText: z.string().min(1),
    options: z.array(z.object({
      optionText: z.string().min(1),
      isCorrect: z.boolean(),
    })).min(2).max(6),
  })).min(1),
});

const updateTestSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().optional(),
  timePerQuestion: z.number().int().min(10).max(600).optional(),
});

const addQuestionSchema = z.object({
  questionText: z.string().min(1),
  options: z.array(z.object({
    optionText: z.string().min(1),
    isCorrect: z.boolean(),
  })).min(2).max(6),
});

const updateQuestionSchema = z.object({
  questionText: z.string().min(1).optional(),
  options: z.array(z.object({
    id: z.number().optional(),
    optionText: z.string().min(1),
    isCorrect: z.boolean(),
  })).min(2).max(6).optional(),
});

const assignTestSchema = z.object({
  userId: z.number().int().positive(),
});

const assignTestBulkSchema = z.object({
  userIds: z.array(z.number().int().positive()).min(1),
});

const submitAnswersSchema = z.object({
  answers: z.array(z.object({
    questionId: z.number().int().positive(),
    selectedOptionId: z.number().int().positive(),
  })).min(1),
});

// ============================================================================
// Admin Routes
// ============================================================================

/**
 * POST /api/tests
 * Create a new test with questions
 */
router.post('/', authMiddleware, adminAuthMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const validatedData = createTestSchema.parse(req.body);
    const test = await testService.createTest(validatedData, req.user!.userId);
    res.status(201).json({ test });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.errors });
      return;
    }
    const message = error instanceof Error ? error.message : 'Failed to create test';
    res.status(400).json({ error: message });
  }
});

/**
 * PUT /api/tests/:id
 * Update test metadata
 */
router.put('/:id', authMiddleware, adminAuthMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const testId = parseInt(req.params.id);
    const validatedData = updateTestSchema.parse(req.body);
    const test = await testService.updateTest(testId, validatedData, req.user!.userId);
    res.json({ test });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.errors });
      return;
    }
    const message = error instanceof Error ? error.message : 'Failed to update test';
    res.status(400).json({ error: message });
  }
});

/**
 * DELETE /api/tests/:id
 * Delete a test
 */
router.delete('/:id', authMiddleware, adminAuthMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const testId = parseInt(req.params.id);
    await testService.deleteTest(testId, req.user!.userId);
    res.json({ message: 'Test deleted successfully' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete test';
    res.status(400).json({ error: message });
  }
});

/**
 * POST /api/tests/:id/questions
 * Add a question to a test
 */
router.post('/:id/questions', authMiddleware, adminAuthMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const testId = parseInt(req.params.id);
    const validatedData = addQuestionSchema.parse(req.body);
    const question = await testService.addQuestion(testId, validatedData, req.user!.userId);
    res.status(201).json({ question });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.errors });
      return;
    }
    const message = error instanceof Error ? error.message : 'Failed to add question';
    res.status(400).json({ error: message });
  }
});

/**
 * PUT /api/tests/:testId/questions/:questionId
 * Update a question
 */
router.put('/:testId/questions/:questionId', authMiddleware, adminAuthMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const questionId = parseInt(req.params.questionId);
    const validatedData = updateQuestionSchema.parse(req.body);
    const question = await testService.updateQuestion(questionId, validatedData, req.user!.userId);
    res.json({ question });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.errors });
      return;
    }
    const message = error instanceof Error ? error.message : 'Failed to update question';
    res.status(400).json({ error: message });
  }
});

/**
 * DELETE /api/tests/:testId/questions/:questionId
 * Delete a question
 */
router.delete('/:testId/questions/:questionId', authMiddleware, adminAuthMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const questionId = parseInt(req.params.questionId);
    await testService.deleteQuestion(questionId, req.user!.userId);
    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete question';
    res.status(400).json({ error: message });
  }
});

/**
 * POST /api/tests/:id/assign
 * Assign test to a single user
 */
router.post('/:id/assign', authMiddleware, adminAuthMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const testId = parseInt(req.params.id);
    const validatedData = assignTestSchema.parse(req.body);
    const assignment = await testService.assignTest(testId, validatedData.userId, req.user!.userId);
    res.status(201).json({ assignment });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.errors });
      return;
    }
    const message = error instanceof Error ? error.message : 'Failed to assign test';
    res.status(400).json({ error: message });
  }
});

/**
 * POST /api/tests/:id/assign-bulk
 * Assign test to multiple users
 */
router.post('/:id/assign-bulk', authMiddleware, adminAuthMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const testId = parseInt(req.params.id);
    const validatedData = assignTestBulkSchema.parse(req.body);
    const assignments = await testService.assignTestBulk(testId, validatedData.userIds, req.user!.userId);
    res.status(201).json({ assignments, count: assignments.length });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.errors });
      return;
    }
    const message = error instanceof Error ? error.message : 'Failed to assign test';
    res.status(400).json({ error: message });
  }
});

/**
 * GET /api/tests/:id/results
 * Get all user results for a test (admin only)
 */
router.get('/:id/results', authMiddleware, adminAuthMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const testId = parseInt(req.params.id);
    const results = await testService.getTestResults(testId, req.user!.userId);
    res.json({ results });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to get results';
    res.status(400).json({ error: message });
  }
});

// ============================================================================
// User Routes
// ============================================================================

/**
 * GET /api/tests
 * Get all tests assigned to the current user
 */
router.get('/', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const tests = await testService.getUserTests(req.user!.userId);
    res.json({ tests });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to get tests';
    res.status(500).json({ error: message });
  }
});

/**
 * GET /api/tests/:id
 * Get test metadata (not questions)
 */
router.get('/:id', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const testId = parseInt(req.params.id);
    const test = await testService.getTestById(testId, req.user!.userId);
    res.json({ test });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to get test';
    res.status(400).json({ error: message });
  }
});

/**
 * POST /api/tests/:id/start
 * Start a test attempt (returns questions)
 */
router.post('/:id/start', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const testId = parseInt(req.params.id);
    const result = await testService.startTestAttempt(testId, req.user!.userId);
    res.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to start test';
    res.status(400).json({ error: message });
  }
});

/**
 * POST /api/tests/:id/submit
 * Submit test answers and get score
 */
router.post('/:id/submit', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const testId = parseInt(req.params.id);
    const validatedData = submitAnswersSchema.parse(req.body);
    const result = await testService.submitTestAnswers(testId, req.user!.userId, validatedData);
    res.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.errors });
      return;
    }
    const message = error instanceof Error ? error.message : 'Failed to submit test';
    res.status(400).json({ error: message });
  }
});

/**
 * GET /api/tests/:id/attempt/:attemptId
 * Get detailed results for an attempt
 */
router.get('/:id/attempt/:attemptId', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const attemptId = parseInt(req.params.attemptId);
    const results = await testService.getAttemptResults(attemptId, req.user!.userId);
    res.json({ results });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to get attempt results';
    res.status(400).json({ error: message });
  }
});

export default router;
