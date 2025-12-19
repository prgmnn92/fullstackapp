import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';

interface ResultsSummaryProps {
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  startedAt: string;
  completedAt: string;
}

export default function ResultsSummary({
  score,
  correctAnswers,
  totalQuestions,
  startedAt,
  completedAt,
}: ResultsSummaryProps) {
  // Calculate time taken
  const timeTaken = Math.round(
    (new Date(completedAt).getTime() - new Date(startedAt).getTime()) / 1000
  );
  const minutes = Math.floor(timeTaken / 60);
  const seconds = timeTaken % 60;

  // Determine pass/fail (assuming 70% is passing)
  const passed = score >= 70;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Test Results</span>
          <Badge variant={passed ? 'default' : 'destructive'}>
            {passed ? 'Passed' : 'Failed'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Score percentage */}
        <div className="text-center py-6">
          <div className="text-6xl font-bold text-primary">{score}%</div>
          <p className="text-muted-foreground mt-2">Your Score</p>
        </div>

        {/* Statistics grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-green-600">{correctAnswers}</div>
            <p className="text-sm text-muted-foreground">Correct</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-red-600">
              {totalQuestions - correctAnswers}
            </div>
            <p className="text-sm text-muted-foreground">Incorrect</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold">{totalQuestions}</div>
            <p className="text-sm text-muted-foreground">Total Questions</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold">
              {minutes}:{seconds.toString().padStart(2, '0')}
            </div>
            <p className="text-sm text-muted-foreground">Time Taken</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
