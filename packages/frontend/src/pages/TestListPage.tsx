import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import TestCard from '../components/tests/TestCard';
import { useAuthStore } from '../store/authStore';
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
  const { user } = useAuthStore();
  const [tests, setTests] = useState<Test[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const isAdmin = user?.isAdmin || false;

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

  const handleDeleteTest = async (testId: number) => {
    if (!confirm('Are you sure you want to delete this test? This action cannot be undone.')) {
      return;
    }

    try {
      await api.delete(`/tests/${testId}`);
      alert('Test deleted successfully');
      loadTests();
    } catch (error: any) {
      console.error('Failed to delete test:', error);
      alert(error.response?.data?.error || 'Failed to delete test');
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
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold">{isAdmin ? 'Test Management' : 'My Tests'}</h1>
            {isAdmin && (
              <span className="px-2 py-1 text-xs font-semibold bg-blue-100 text-blue-800 rounded">
                ADMIN
              </span>
            )}
          </div>
          <div className="flex gap-2">
            {isAdmin && (
              <Button onClick={() => navigate('/tests/create')}>
                + Create New Test
              </Button>
            )}
            <Button variant="outline" onClick={() => navigate('/dashboard')}>
              ← Back to Dashboard
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-8">
        {tests.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-xl text-muted-foreground">
              {isAdmin ? 'No tests created yet' : 'No tests assigned to you yet'}
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              {isAdmin
                ? 'Click "Create New Test" to get started'
                : 'Check back later or contact your administrator'
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {tests.map((test) => (
              <div key={test.testId} className="relative">
                <TestCard test={test} />
                {isAdmin && (
                  <div className="mt-2 flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => navigate(`/tests/${test.testId}/edit`)}
                      className="flex-1"
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => navigate(`/tests/${test.testId}/assign`)}
                      className="flex-1"
                    >
                      Assign
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleDeleteTest(test.testId)}
                      className="flex-1"
                    >
                      Delete
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
