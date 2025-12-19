import { db } from '../db/index.js';
import { tests, questions, options, testAssignments, testAttempts, userAnswers, users } from '../db/schema.js';
import { eq, and, inArray } from 'drizzle-orm';

// ============================================================================
// Types and Interfaces
// ============================================================================

export interface CreateTestData {
  title: string;
  description?: string;
  timePerQuestion: number;
  questions: {
    questionText: string;
    options: {
      optionText: string;
      isCorrect: boolean;
    }[];
  }[];
}

export interface UpdateTestData {
  title?: string;
  description?: string;
  timePerQuestion?: number;
}

export interface AddQuestionData {
  questionText: string;
  options: {
    optionText: string;
    isCorrect: boolean;
  }[];
}

export interface UpdateQuestionData {
  questionText?: string;
  options?: {
    id?: number;
    optionText: string;
    isCorrect: boolean;
  }[];
}

export interface SubmitAnswersData {
  answers: {
    questionId: number;
    selectedOptionId: number;
  }[];
}

// ============================================================================
// Admin Operations
// ============================================================================

/**
 * Create a new test with questions and options
 */
export const createTest = async (data: CreateTestData, adminId: number) => {
  // Validate: at least one question
  if (data.questions.length === 0) {
    throw new Error('Test must have at least one question');
  }

  // Validate: each question has at least 2 options with exactly one correct
  for (const question of data.questions) {
    if (question.options.length < 2) {
      throw new Error('Each question must have at least 2 options');
    }

    const correctCount = question.options.filter(o => o.isCorrect).length;
    if (correctCount !== 1) {
      throw new Error('Each question must have exactly one correct answer');
    }
  }

  // Create test
  const [test] = await db.insert(tests).values({
    title: data.title,
    description: data.description || null,
    timePerQuestion: data.timePerQuestion,
    createdById: adminId,
  }).returning();

  // Create questions and options
  for (let i = 0; i < data.questions.length; i++) {
    const questionData = data.questions[i];

    const [question] = await db.insert(questions).values({
      testId: test.id,
      questionText: questionData.questionText,
      orderIndex: i,
    }).returning();

    // Create options for this question
    for (let j = 0; j < questionData.options.length; j++) {
      const optionData = questionData.options[j];

      await db.insert(options).values({
        questionId: question.id,
        optionText: optionData.optionText,
        isCorrect: optionData.isCorrect,
        orderIndex: j,
      });
    }
  }

  return test;
};

/**
 * Update test metadata (not questions)
 */
export const updateTest = async (testId: number, data: UpdateTestData, adminId: number) => {
  // Verify test exists and admin created it
  const [test] = await db.select().from(tests).where(eq(tests.id, testId));

  if (!test) {
    throw new Error('Test not found');
  }

  if (test.createdById !== adminId) {
    throw new Error('Only the test creator can update it');
  }

  // Update test
  const [updated] = await db.update(tests)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(tests.id, testId))
    .returning();

  return updated;
};

/**
 * Delete test (cascades to questions, options, assignments, attempts)
 */
export const deleteTest = async (testId: number, adminId: number) => {
  // Verify test exists and admin created it
  const [test] = await db.select().from(tests).where(eq(tests.id, testId));

  if (!test) {
    throw new Error('Test not found');
  }

  if (test.createdById !== adminId) {
    throw new Error('Only the test creator can delete it');
  }

  await db.delete(tests).where(eq(tests.id, testId));
};

/**
 * Add a question to an existing test
 */
export const addQuestion = async (testId: number, data: AddQuestionData, adminId: number) => {
  // Verify test exists and admin created it
  const [test] = await db.select().from(tests).where(eq(tests.id, testId));

  if (!test) {
    throw new Error('Test not found');
  }

  if (test.createdById !== adminId) {
    throw new Error('Only the test creator can modify it');
  }

  // Validate options
  if (data.options.length < 2) {
    throw new Error('Question must have at least 2 options');
  }

  const correctCount = data.options.filter(o => o.isCorrect).length;
  if (correctCount !== 1) {
    throw new Error('Question must have exactly one correct answer');
  }

  // Get next order index
  const existingQuestions = await db.select().from(questions).where(eq(questions.testId, testId));
  const nextOrderIndex = existingQuestions.length;

  // Create question
  const [question] = await db.insert(questions).values({
    testId,
    questionText: data.questionText,
    orderIndex: nextOrderIndex,
  }).returning();

  // Create options
  for (let i = 0; i < data.options.length; i++) {
    await db.insert(options).values({
      questionId: question.id,
      optionText: data.options[i].optionText,
      isCorrect: data.options[i].isCorrect,
      orderIndex: i,
    });
  }

  return question;
};

/**
 * Update a question
 */
export const updateQuestion = async (questionId: number, data: UpdateQuestionData, adminId: number) => {
  // Verify question exists
  const [question] = await db.select().from(questions).where(eq(questions.id, questionId));

  if (!question) {
    throw new Error('Question not found');
  }

  // Verify admin created the test
  const [test] = await db.select().from(tests).where(eq(tests.id, question.testId));

  if (test.createdById !== adminId) {
    throw new Error('Only the test creator can modify it');
  }

  // Update question text if provided
  if (data.questionText) {
    await db.update(questions)
      .set({ questionText: data.questionText })
      .where(eq(questions.id, questionId));
  }

  // Update options if provided
  if (data.options) {
    // Validate options
    if (data.options.length < 2) {
      throw new Error('Question must have at least 2 options');
    }

    const correctCount = data.options.filter(o => o.isCorrect).length;
    if (correctCount !== 1) {
      throw new Error('Question must have exactly one correct answer');
    }

    // Delete existing options
    await db.delete(options).where(eq(options.questionId, questionId));

    // Create new options
    for (let i = 0; i < data.options.length; i++) {
      await db.insert(options).values({
        questionId,
        optionText: data.options[i].optionText,
        isCorrect: data.options[i].isCorrect,
        orderIndex: i,
      });
    }
  }

  return question;
};

/**
 * Delete a question
 */
export const deleteQuestion = async (questionId: number, adminId: number) => {
  // Verify question exists
  const [question] = await db.select().from(questions).where(eq(questions.id, questionId));

  if (!question) {
    throw new Error('Question not found');
  }

  // Verify admin created the test
  const [test] = await db.select().from(tests).where(eq(tests.id, question.testId));

  if (test.createdById !== adminId) {
    throw new Error('Only the test creator can modify it');
  }

  await db.delete(questions).where(eq(questions.id, questionId));
};

/**
 * Assign test to a single user
 */
export const assignTest = async (testId: number, userId: number, adminId: number) => {
  // Verify test exists and admin created it
  const [test] = await db.select().from(tests).where(eq(tests.id, testId));

  if (!test) {
    throw new Error('Test not found');
  }

  if (test.createdById !== adminId) {
    throw new Error('Only the test creator can assign it');
  }

  // Verify user exists
  const [user] = await db.select().from(users).where(eq(users.id, userId));

  if (!user) {
    throw new Error('User not found');
  }

  // Check if already assigned
  const existing = await db.select()
    .from(testAssignments)
    .where(and(eq(testAssignments.testId, testId), eq(testAssignments.userId, userId)));

  if (existing.length > 0) {
    throw new Error('Test already assigned to this user');
  }

  // Create assignment
  const [assignment] = await db.insert(testAssignments).values({
    testId,
    userId,
  }).returning();

  return assignment;
};

/**
 * Assign test to multiple users
 */
export const assignTestBulk = async (testId: number, userIds: number[], adminId: number) => {
  // Verify test exists and admin created it
  const [test] = await db.select().from(tests).where(eq(tests.id, testId));

  if (!test) {
    throw new Error('Test not found');
  }

  if (test.createdById !== adminId) {
    throw new Error('Only the test creator can assign it');
  }

  // Get existing assignments
  const existing = await db.select()
    .from(testAssignments)
    .where(and(eq(testAssignments.testId, testId), inArray(testAssignments.userId, userIds)));

  const existingUserIds = new Set(existing.map(a => a.userId));

  // Create assignments for users who don't have them
  const assignments = [];
  for (const userId of userIds) {
    if (!existingUserIds.has(userId)) {
      const [assignment] = await db.insert(testAssignments).values({
        testId,
        userId,
      }).returning();
      assignments.push(assignment);
    }
  }

  return assignments;
};

/**
 * Get all results for a test (admin only)
 */
export const getTestResults = async (testId: number, adminId: number) => {
  // Verify test exists and admin created it
  const [test] = await db.select().from(tests).where(eq(tests.id, testId));

  if (!test) {
    throw new Error('Test not found');
  }

  if (test.createdById !== adminId) {
    throw new Error('Only the test creator can view results');
  }

  // Get all attempts for this test
  const attempts = await db.select({
    id: testAttempts.id,
    userId: testAttempts.userId,
    score: testAttempts.score,
    totalQuestions: testAttempts.totalQuestions,
    correctAnswers: testAttempts.correctAnswers,
    startedAt: testAttempts.startedAt,
    completedAt: testAttempts.completedAt,
    username: users.username,
    email: users.email,
  })
  .from(testAttempts)
  .leftJoin(users, eq(testAttempts.userId, users.id))
  .where(eq(testAttempts.testId, testId));

  return attempts;
};

// ============================================================================
// User Operations
// ============================================================================

/**
 * Get all tests assigned to a user
 */
export const getUserTests = async (userId: number) => {
  const assignments = await db.select({
    testId: testAssignments.testId,
    assignedAt: testAssignments.assignedAt,
    title: tests.title,
    description: tests.description,
    timePerQuestion: tests.timePerQuestion,
  })
  .from(testAssignments)
  .leftJoin(tests, eq(testAssignments.testId, tests.id))
  .where(eq(testAssignments.userId, userId));

  // Check if user has attempted each test
  const testsWithStatus = await Promise.all(assignments.map(async (assignment) => {
    const [attempt] = await db.select()
      .from(testAttempts)
      .where(and(
        eq(testAttempts.testId, assignment.testId),
        eq(testAttempts.userId, userId)
      ));

    return {
      ...assignment,
      attempted: !!attempt,
      attemptId: attempt?.id,
      score: attempt?.score,
    };
  }));

  return testsWithStatus;
};

/**
 * Get test details by ID (metadata only, not questions)
 */
export const getTestById = async (testId: number, userId: number) => {
  // Verify user has access
  const [assignment] = await db.select()
    .from(testAssignments)
    .where(and(eq(testAssignments.testId, testId), eq(testAssignments.userId, userId)));

  if (!assignment) {
    throw new Error('Test not assigned to user');
  }

  const [test] = await db.select().from(tests).where(eq(tests.id, testId));

  if (!test) {
    throw new Error('Test not found');
  }

  // Check if user has attempted
  const [attempt] = await db.select()
    .from(testAttempts)
    .where(and(eq(testAttempts.testId, testId), eq(testAttempts.userId, userId)));

  return {
    ...test,
    attempted: !!attempt,
    attemptId: attempt?.id,
    score: attempt?.score,
  };
};

/**
 * Start a test attempt (returns questions)
 */
export const startTestAttempt = async (testId: number, userId: number) => {
  // Verify user has access
  const [assignment] = await db.select()
    .from(testAssignments)
    .where(and(eq(testAssignments.testId, testId), eq(testAssignments.userId, userId)));

  if (!assignment) {
    throw new Error('Test not assigned to user');
  }

  // Check if user has already attempted
  const existing = await db.select()
    .from(testAttempts)
    .where(and(eq(testAttempts.testId, testId), eq(testAttempts.userId, userId)));

  if (existing.length > 0) {
    throw new Error('Test already attempted');
  }

  // Get test and questions
  const [test] = await db.select().from(tests).where(eq(tests.id, testId));

  const testQuestions = await db.select()
    .from(questions)
    .where(eq(questions.testId, testId))
    .orderBy(questions.orderIndex);

  // Get options for each question
  const questionsWithOptions = await Promise.all(testQuestions.map(async (question) => {
    const questionOptions = await db.select()
      .from(options)
      .where(eq(options.questionId, question.id))
      .orderBy(options.orderIndex);

    // Remove isCorrect from options returned to user
    const sanitizedOptions = questionOptions.map(({ isCorrect, ...rest }) => rest);

    return {
      ...question,
      options: sanitizedOptions,
    };
  }));

  return {
    test,
    questions: questionsWithOptions,
  };
};

/**
 * Submit test answers and calculate score
 */
export const submitTestAnswers = async (testId: number, userId: number, data: SubmitAnswersData) => {
  // Verify user has access
  const [assignment] = await db.select()
    .from(testAssignments)
    .where(and(eq(testAssignments.testId, testId), eq(testAssignments.userId, userId)));

  if (!assignment) {
    throw new Error('Test not assigned to user');
  }

  // Check if user has already attempted
  const existing = await db.select()
    .from(testAttempts)
    .where(and(eq(testAttempts.testId, testId), eq(testAttempts.userId, userId)));

  if (existing.length > 0) {
    throw new Error('Test already attempted');
  }

  // Get test questions
  const testQuestions = await db.select()
    .from(questions)
    .where(eq(questions.testId, testId));

  const totalQuestions = testQuestions.length;

  // Validate all questions were answered
  if (data.answers.length !== totalQuestions) {
    throw new Error('All questions must be answered');
  }

  // Get all options to check correctness
  const questionIds = testQuestions.map(q => q.id);
  const allOptions = await db.select()
    .from(options)
    .where(inArray(options.questionId, questionIds));

  // Create attempt record
  const startedAt = new Date();
  const completedAt = new Date();

  let correctAnswers = 0;
  const answerResults = [];

  for (const answer of data.answers) {
    const option = allOptions.find(o => o.id === answer.selectedOptionId);

    if (!option) {
      throw new Error('Invalid option selected');
    }

    if (option.questionId !== answer.questionId) {
      throw new Error('Option does not belong to question');
    }

    const isCorrect = option.isCorrect;
    if (isCorrect) {
      correctAnswers++;
    }

    answerResults.push({
      questionId: answer.questionId,
      selectedOptionId: answer.selectedOptionId,
      isCorrect,
    });
  }

  // Calculate score
  const score = Math.round((correctAnswers / totalQuestions) * 100);

  // Create attempt
  const [attempt] = await db.insert(testAttempts).values({
    testId,
    userId,
    score,
    totalQuestions,
    correctAnswers,
    startedAt,
    completedAt,
  }).returning();

  // Store user answers
  for (const result of answerResults) {
    await db.insert(userAnswers).values({
      attemptId: attempt.id,
      questionId: result.questionId,
      selectedOptionId: result.selectedOptionId,
      isCorrect: result.isCorrect,
    });
  }

  return {
    attemptId: attempt.id,
    score,
    correctAnswers,
    totalQuestions,
  };
};

/**
 * Get attempt results with detailed answers
 */
export const getAttemptResults = async (attemptId: number, userId: number) => {
  // Verify attempt exists and belongs to user
  const [attempt] = await db.select()
    .from(testAttempts)
    .where(eq(testAttempts.id, attemptId));

  if (!attempt) {
    throw new Error('Attempt not found');
  }

  if (attempt.userId !== userId) {
    throw new Error('Attempt does not belong to user');
  }

  // Get user answers
  const answers = await db.select({
    questionId: userAnswers.questionId,
    selectedOptionId: userAnswers.selectedOptionId,
    isCorrect: userAnswers.isCorrect,
    questionText: questions.questionText,
  })
  .from(userAnswers)
  .leftJoin(questions, eq(userAnswers.questionId, questions.id))
  .where(eq(userAnswers.attemptId, attemptId));

  // Get all options for these questions
  const questionIds = answers.map(a => a.questionId);
  const allOptions = await db.select()
    .from(options)
    .where(inArray(options.questionId, questionIds));

  // Build detailed results
  const detailedAnswers = answers.map(answer => {
    const questionOptions = allOptions.filter(o => o.questionId === answer.questionId);
    const selectedOption = questionOptions.find(o => o.id === answer.selectedOptionId);
    const correctOption = questionOptions.find(o => o.isCorrect);

    return {
      questionText: answer.questionText,
      selectedOption: selectedOption?.optionText,
      correctOption: correctOption?.optionText,
      isCorrect: answer.isCorrect,
    };
  });

  return {
    score: attempt.score,
    correctAnswers: attempt.correctAnswers,
    totalQuestions: attempt.totalQuestions,
    startedAt: attempt.startedAt,
    completedAt: attempt.completedAt,
    answers: detailedAnswers,
  };
};
