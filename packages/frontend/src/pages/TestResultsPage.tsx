import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import ResultsSummary from '../components/tests/ResultsSummary';
import QuestionReview from '../components/tests/QuestionReview';
import api from '../lib/api';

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

export default function TestResultsPage() {
  const { testId, attemptId } = useParams();
  const navigate = useNavigate();
  const [results, setResults] = useState<TestResults | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadResults();
  }, [testId, attemptId]);

  const loadResults = async () => {
    try {
      const response = await api.get(`/tests/${testId}/attempt/${attemptId}`);
      setResults(response.data.results);
    } catch (error) {
      console.error('Failed to load results:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="text-xl font-semibold">Loading results...</div>
        </div>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="text-xl font-semibold">Results not found</div>
          <Button onClick={() => navigate('/tests')} className="mt-4">
            Back to Tests
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <h1 className="text-xl font-bold">Test Results</h1>
          <Button variant="outline" onClick={() => navigate('/tests')}>
            ← Back to Tests
          </Button>
        </div>
      </header>

      <main className="container mx-auto p-8 max-w-4xl">
        <div className="space-y-8">
          {/* Results summary */}
          <ResultsSummary
            score={results.score}
            correctAnswers={results.correctAnswers}
            totalQuestions={results.totalQuestions}
            startedAt={results.startedAt}
            completedAt={results.completedAt}
          />

          {/* Question by question review */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Question Review</h2>
            {results.answers.map((answer, index) => (
              <QuestionReview
                key={index}
                questionNumber={index + 1}
                questionText={answer.questionText}
                selectedOption={answer.selectedOption}
                correctOption={answer.correctOption}
                isCorrect={answer.isCorrect}
              />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
