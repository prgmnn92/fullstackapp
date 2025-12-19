import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface TestCardProps {
  test: {
    testId: number;
    title: string;
    description: string | null;
    timePerQuestion: number;
    assignedAt: string;
    attempted: boolean;
    attemptId?: number;
    score?: number;
  };
}

export default function TestCard({ test }: TestCardProps) {
  const navigate = useNavigate();

  const handleAction = () => {
    if (test.attempted && test.attemptId) {
      // View results
      navigate(`/tests/${test.testId}/results/${test.attemptId}`);
    } else {
      // Take test
      navigate(`/tests/${test.testId}/take`);
    }
  };

  return (
    <Card className="w-full hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg">{test.title}</CardTitle>
          <Badge variant={test.attempted ? 'secondary' : 'default'}>
            {test.attempted ? 'Completed' : 'Pending'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Description */}
        {test.description && (
          <p className="text-sm text-muted-foreground">{test.description}</p>
        )}

        {/* Test info */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <span>⏱️</span>
            <span>{test.timePerQuestion}s per question</span>
          </div>
          {test.attempted && test.score !== undefined && (
            <div className="flex items-center gap-1">
              <span>📊</span>
              <span className="font-medium text-foreground">{test.score}%</span>
            </div>
          )}
        </div>

        {/* Action button */}
        <Button onClick={handleAction} className="w-full">
          {test.attempted ? 'View Results' : 'Start Test'}
        </Button>
      </CardContent>
    </Card>
  );
}
