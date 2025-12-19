import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import api from '../lib/api';

export default function TestEditPage() {
  const { testId } = useParams<{ testId: string }>();
  const navigate = useNavigate();
  const [testTitle, setTestTitle] = useState('');
  const [testDescription, setTestDescription] = useState('');
  const [timePerQuestion, setTimePerQuestion] = useState(60);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadTest();
  }, [testId]);

  const loadTest = async () => {
    try {
      const response = await api.get(`/tests/${testId}`);
      const test = response.data.test;
      setTestTitle(test.title);
      setTestDescription(test.description || '');
      setTimePerQuestion(test.timePerQuestion);
    } catch (error) {
      console.error('Failed to load test:', error);
      alert('Failed to load test');
      navigate('/tests');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!testTitle.trim()) {
      alert('Test title is required');
      return;
    }

    setIsSaving(true);

    try {
      await api.put(`/tests/${testId}`, {
        title: testTitle,
        description: testDescription || null,
        timePerQuestion,
      });

      alert('Test updated successfully!');
      navigate('/tests');
    } catch (error: any) {
      console.error('Failed to update test:', error);
      alert(error.response?.data?.error || 'Failed to update test');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-muted-foreground">Loading test...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <h1 className="text-xl font-bold">Edit Test</h1>
          <Button variant="outline" onClick={() => navigate('/tests')}>
            Back to Tests
          </Button>
        </div>
      </header>

      <main className="container mx-auto p-8">
        <Card>
          <CardHeader>
            <CardTitle>Test Details</CardTitle>
            <p className="text-sm text-muted-foreground">
              Note: To edit questions, you'll need to delete and recreate the test
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Test Title</Label>
                <Input
                  id="title"
                  value={testTitle}
                  onChange={(e) => setTestTitle(e.target.value)}
                  placeholder="Enter test title"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description (optional)</Label>
                <Textarea
                  id="description"
                  value={testDescription}
                  onChange={(e) => setTestDescription(e.target.value)}
                  placeholder="Enter test description"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="timePerQuestion">Time Per Question (seconds)</Label>
                <Input
                  id="timePerQuestion"
                  type="number"
                  min={10}
                  max={600}
                  value={timePerQuestion}
                  onChange={(e) => setTimePerQuestion(parseInt(e.target.value))}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Recommended: 30-120 seconds per question
                </p>
              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/tests')}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
