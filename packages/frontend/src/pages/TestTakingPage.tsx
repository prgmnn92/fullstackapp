import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTestStore } from '../store/testStore';
import { Button } from '../components/ui/button';
import { Alert, AlertDescription } from '../components/ui/alert';
import CountdownTimer from '../components/tests/CountdownTimer';
import QuestionDisplay from '../components/tests/QuestionDisplay';
import TestProgressBar from '../components/tests/TestProgressBar';

export default function TestTakingPage() {
  const { testId } = useParams();
  const navigate = useNavigate();
  const [isStarting, setIsStarting] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const {
    currentTest,
    questions,
    currentQuestionIndex,
    answers,
    timeRemaining,
    isSubmitting,
    startTest,
    selectAnswer,
    nextQuestion,
    previousQuestion,
    submitTest,
    resetTest,
  } = useTestStore();

  // Start test on mount
  useEffect(() => {
    const initTest = async () => {
      try {
        await startTest(Number(testId));
      } catch (error: any) {
        setError(error.response?.data?.error || 'Failed to start test');
      } finally {
        setIsStarting(false);
      }
    };

    initTest();

    // Cleanup on unmount
    return () => {
      resetTest();
    };
  }, [testId]);

  // Prevent browser refresh during test
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (currentTest && !isSubmitting) {
        e.preventDefault();
        e.returnValue = 'Test in progress. Are you sure you want to leave?';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [currentTest, isSubmitting]);

  // Auto-submit when timer expires
  const handleTimerExpire = () => {
    if (currentQuestionIndex < questions.length - 1) {
      // Move to next question
      nextQuestion();
    } else {
      // Last question - submit test
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    try {
      await submitTest(Number(testId));
      // Navigate to results - the store will have the attemptId from submit response
      // For now, navigate back to test list
      navigate('/tests');
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to submit test');
    }
  };

  const canGoNext = () => {
    const currentQuestion = questions[currentQuestionIndex];
    return currentQuestion && answers.has(currentQuestion.id);
  };

  if (isStarting) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="text-xl font-semibold">Starting test...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-xl font-semibold text-red-600">{error}</div>
          <Button onClick={() => navigate('/tests')}>Back to Tests</Button>
        </div>
      </div>
    );
  }

  if (!currentTest || questions.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="text-xl font-semibold">Test not found</div>
          <Button onClick={() => navigate('/tests')} className="mt-4">
            Back to Tests
          </Button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const selectedOptionId = currentQuestion ? answers.get(currentQuestion.id) : undefined;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with progress */}
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold">{currentTest.title}</h1>
            <div className="text-sm text-muted-foreground">
              Question {currentQuestionIndex + 1} of {questions.length}
            </div>
          </div>
          <TestProgressBar
            current={currentQuestionIndex + 1}
            total={questions.length}
          />
        </div>
      </header>

      <main className="container mx-auto p-8 max-w-4xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Timer sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <CountdownTimer
                timeRemaining={timeRemaining}
                totalTime={currentTest.timePerQuestion}
                onExpire={handleTimerExpire}
              />

              {/* Warning if no answer selected */}
              {!selectedOptionId && (
                <Alert className="mt-4">
                  <AlertDescription>
                    Please select an answer before proceeding
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </div>

          {/* Question area */}
          <div className="lg:col-span-2 space-y-6">
            {currentQuestion && (
              <QuestionDisplay
                question={currentQuestion}
                selectedOptionId={selectedOptionId}
                onSelectOption={selectAnswer}
                disabled={isSubmitting}
              />
            )}

            {/* Navigation buttons */}
            <div className="flex items-center justify-between pt-4">
              <Button
                variant="outline"
                onClick={previousQuestion}
                disabled={currentQuestionIndex === 0 || isSubmitting}
              >
                ← Previous
              </Button>

              {currentQuestionIndex < questions.length - 1 ? (
                <Button
                  onClick={nextQuestion}
                  disabled={!canGoNext() || isSubmitting}
                >
                  Next →
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={!canGoNext() || isSubmitting}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Test'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
