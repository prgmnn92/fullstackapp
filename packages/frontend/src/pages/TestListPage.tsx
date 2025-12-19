import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import TestCard from '../components/tests/TestCard';
import api from '../lib/api';

interface Test {
  testId: number;
  title: string;
  description: string | null;
  timePerQuestion: number;
  assignedAt: string;
  attempted: boolean;
  attemptId?: number;
  score?: number;
}

export default function TestListPage() {
  const navigate = useNavigate();
  const [tests, setTests] = useState<Test[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTests();
  }, []);

  const loadTests = async () => {
    try {
      const response = await api.get('/tests');
      setTests(response.data.tests);
    } catch (error) {
      console.error('Failed to load tests:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="text-xl font-semibold">Loading tests...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <h1 className="text-xl font-bold">My Tests</h1>
          <Button variant="outline" onClick={() => navigate('/dashboard')}>
            ← Back to Dashboard
          </Button>
        </div>
      </header>

      <main className="container mx-auto p-8">
        {tests.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-xl text-muted-foreground">
              No tests assigned to you yet
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Check back later or contact your administrator
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {tests.map((test) => (
              <TestCard key={test.testId} test={test} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
