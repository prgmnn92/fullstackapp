import { create } from 'zustand';
import api from '../lib/api';

// ============================================================================
// Types and Interfaces
// ============================================================================

interface Test {
  id: number;
  title: string;
  description: string | null;
  timePerQuestion: number;
  createdById: number;
  createdAt: string;
  updatedAt: string;
}

interface Option {
  id: number;
  questionId: number;
  optionText: string;
  orderIndex: number;
  createdAt: string;
}

interface Question {
  id: number;
  testId: number;
  questionText: string;
  orderIndex: number;
  createdAt: string;
  options: Option[];
}

interface Attempt {
  id: number;
  testId: number;
  userId: number;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  startedAt: string;
  completedAt: string;
}

interface TestResults {
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  startedAt: string;
  completedAt: string;
  answers: {
    questionText: string;
    selectedOption: string;
    correctOption: string;
    isCorrect: boolean;
  }[];
}

interface TestState {
  // Current test state
  currentTest: Test | null;
  questions: Question[];
  currentQuestionIndex: number;
  answers: Map<number, number>; // questionId → selectedOptionId
  timeRemaining: number;
  timerInterval: number | null;
  isSubmitting: boolean;
  results: TestResults | null;

  // Actions
  startTest: (testId: number) => Promise<void>;
  selectAnswer: (questionId: number, optionId: number) => void;
  nextQuestion: () => void;
  previousQuestion: () => void;
  submitTest: (testId: number) => Promise<void>;
  loadTestResults: (testId: number, attemptId: number) => Promise<void>;
  resetTest: () => void;

  // Timer management
  startTimer: () => void;
  stopTimer: () => void;
  decrementTimer: () => void;
  resetTimer: () => void;
}

// ============================================================================
// Store Implementation
// ============================================================================

export const useTestStore = create<TestState>((set, get) => ({
  // Initial state
  currentTest: null,
  questions: [],
  currentQuestionIndex: 0,
  answers: new Map(),
  timeRemaining: 0,
  timerInterval: null,
  isSubmitting: false,
  results: null,

  /**
   * Start a test attempt and load questions
   */
  startTest: async (testId: number) => {
    try {
      const response = await api.post(`/tests/${testId}/start`);
      const { test, questions } = response.data;

      set({
        currentTest: test,
        questions,
        currentQuestionIndex: 0,
        answers: new Map(),
        timeRemaining: test.timePerQuestion,
        isSubmitting: false,
        results: null,
      });

      // Start timer
      get().startTimer();
    } catch (error: any) {
      console.error('Failed to start test:', error);
      throw error;
    }
  },

  /**
   * Select an answer for a question
   */
  selectAnswer: (questionId: number, optionId: number) => {
    set(state => {
      const newAnswers = new Map(state.answers);
      newAnswers.set(questionId, optionId);
      return { answers: newAnswers };
    });
  },

  /**
   * Move to next question
   */
  nextQuestion: () => {
    const { questions, currentQuestionIndex, currentTest } = get();

    if (currentQuestionIndex < questions.length - 1) {
      // Stop current timer
      get().stopTimer();

      // Move to next question
      set({
        currentQuestionIndex: currentQuestionIndex + 1,
        timeRemaining: currentTest?.timePerQuestion || 0,
      });

      // Start new timer
      get().startTimer();
    }
  },

  /**
   * Move to previous question
   */
  previousQuestion: () => {
    const { currentQuestionIndex, currentTest } = get();

    if (currentQuestionIndex > 0) {
      // Stop current timer
      get().stopTimer();

      // Move to previous question
      set({
        currentQuestionIndex: currentQuestionIndex - 1,
        timeRemaining: currentTest?.timePerQuestion || 0,
      });

      // Start new timer
      get().startTimer();
    }
  },

  /**
   * Submit test answers
   */
  submitTest: async (testId: number) => {
    const { answers, questions } = get();

    set({ isSubmitting: true });

    // Stop timer
    get().stopTimer();

    try {
      // Convert Map to array format expected by API
      const answersArray = Array.from(answers.entries()).map(([questionId, selectedOptionId]) => ({
        questionId,
        selectedOptionId,
      }));

      // Validate all questions were answered
      if (answersArray.length !== questions.length) {
        throw new Error('All questions must be answered');
      }

      const response = await api.post(`/tests/${testId}/submit`, {
        answers: answersArray,
      });

      const { attemptId, score, correctAnswers, totalQuestions } = response.data;

      // Load detailed results
      await get().loadTestResults(testId, attemptId);

      set({ isSubmitting: false });
    } catch (error: any) {
      set({ isSubmitting: false });
      console.error('Failed to submit test:', error);
      throw error;
    }
  },

  /**
   * Load test results
   */
  loadTestResults: async (testId: number, attemptId: number) => {
    try {
      const response = await api.get(`/tests/${testId}/attempt/${attemptId}`);
      set({ results: response.data.results });
    } catch (error: any) {
      console.error('Failed to load results:', error);
      throw error;
    }
  },

  /**
   * Reset test state
   */
  resetTest: () => {
    // Stop timer if running
    get().stopTimer();

    set({
      currentTest: null,
      questions: [],
      currentQuestionIndex: 0,
      answers: new Map(),
      timeRemaining: 0,
      isSubmitting: false,
      results: null,
    });
  },

  /**
   * Start the countdown timer
   */
  startTimer: () => {
    // Clear any existing timer
    const { timerInterval } = get();
    if (timerInterval) {
      window.clearInterval(timerInterval);
    }

    // Start new timer (1 second interval)
    const interval = window.setInterval(() => {
      get().decrementTimer();
    }, 1000);

    set({ timerInterval: interval });
  },

  /**
   * Stop the countdown timer
   */
  stopTimer: () => {
    const { timerInterval } = get();
    if (timerInterval) {
      window.clearInterval(timerInterval);
      set({ timerInterval: null });
    }
  },

  /**
   * Decrement timer by 1 second
   */
  decrementTimer: () => {
    const { timeRemaining } = get();

    if (timeRemaining <= 0) {
      // Time's up - stop timer
      get().stopTimer();
      return;
    }

    set({ timeRemaining: timeRemaining - 1 });
  },

  /**
   * Reset timer to full time for current question
   */
  resetTimer: () => {
    const { currentTest } = get();
    if (currentTest) {
      set({ timeRemaining: currentTest.timePerQuestion });
    }
  },
}));
