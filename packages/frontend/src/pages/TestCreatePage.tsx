import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import QuestionForm from '../components/tests/QuestionForm';
import api from '../lib/api';

interface QuestionFormData {
  questionText: string;
  options: Array<{
    optionText: string;
    isCorrect: boolean;
  }>;
}

export default function TestCreatePage() {
  const navigate = useNavigate();
  const [testTitle, setTestTitle] = useState('');
  const [testDescription, setTestDescription] = useState('');
  const [timePerQuestion, setTimePerQuestion] = useState(60);
  const [questions, setQuestions] = useState<QuestionFormData[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [showQuestionForm, setShowQuestionForm] = useState(false);

  const addQuestion = (data: QuestionFormData) => {
    setQuestions([...questions, data]);
    setShowQuestionForm(false);
  };

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!testTitle.trim()) {
      alert('Test title is required');
      return;
    }

    if (questions.length === 0) {
      alert('At least one question is required');
      return;
    }

    // Validate all questions have correct answers
    for (let i = 0; i < questions.length; i++) {
      const correctCount = questions[i].options.filter(opt => opt.isCorrect).length;
      if (correctCount !== 1) {
        alert(`Question ${i + 1} must have exactly one correct answer`);
        return;
      }
    }

    setIsCreating(true);

    try {
      await api.post('/tests', {
        title: testTitle,
        description: testDescription || null,
        timePerQuestion,
        questions,
      });

      alert('Test created successfully!');
      navigate('/tests');
    } catch (error: any) {
      console.error('Failed to create test:', error);
      alert(error.response?.data?.error || 'Failed to create test');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <h1 className="text-xl font-bold">Create New Test</h1>
          <Button variant="outline" onClick={() => navigate('/tests')}>
            Back to Tests
          </Button>
        </div>
      </header>

      <main className="container mx-auto p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Test Metadata */}
          <Card>
            <CardHeader>
              <CardTitle>Test Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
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
            </CardContent>
          </Card>

          {/* Questions Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Questions ({questions.length})</span>
                {!showQuestionForm && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowQuestionForm(true)}
                  >
                    + Add Question
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {questions.length === 0 && !showQuestionForm && (
                <p className="text-center text-muted-foreground py-8">
                  No questions added yet. Click "Add Question" to get started.
                </p>
              )}

              {/* Display existing questions */}
              {questions.map((question, index) => (
                <Card key={index} className="border-2">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold">Question {index + 1}</h4>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => removeQuestion(index)}
                        className="px-3"
                      >
                        ✕ Remove
                      </Button>
                    </div>
                    <p className="mb-4">{question.questionText}</p>
                    <div className="space-y-2">
                      {question.options.map((option, optIndex) => (
                        <div
                          key={optIndex}
                          className={`flex items-center gap-2 p-2 rounded ${
                            option.isCorrect ? 'bg-green-50 border border-green-200' : 'bg-gray-50'
                          }`}
                        >
                          {option.isCorrect && <span className="text-green-600">✓</span>}
                          <span>{option.optionText}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Question form */}
              {showQuestionForm && (
                <QuestionForm
                  onSubmit={addQuestion}
                  onCancel={() => setShowQuestionForm(false)}
                  questionNumber={questions.length + 1}
                />
              )}
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex gap-2">
            <Button
              type="submit"
              disabled={isCreating || questions.length === 0}
              className="w-full"
            >
              {isCreating ? 'Creating Test...' : 'Create Test'}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
