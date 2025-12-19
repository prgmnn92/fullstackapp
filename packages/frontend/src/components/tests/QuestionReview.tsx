import { Card, CardContent } from '../ui/card';

interface QuestionReviewProps {
  questionNumber: number;
  questionText: string;
  selectedOption: string;
  correctOption: string;
  isCorrect: boolean;
}

export default function QuestionReview({
  questionNumber,
  questionText,
  selectedOption,
  correctOption,
  isCorrect,
}: QuestionReviewProps) {
  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Question header */}
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm font-medium text-muted-foreground">
                  Question {questionNumber}
                </span>
                {isCorrect ? (
                  <span className="text-green-600 text-sm font-medium">✓ Correct</span>
                ) : (
                  <span className="text-red-600 text-sm font-medium">✗ Incorrect</span>
                )}
              </div>
              <h3 className="text-base font-medium">{questionText}</h3>
            </div>
          </div>

          {/* Answer details */}
          <div className="space-y-2 bg-gray-50 p-4 rounded-lg">
            {/* Your answer */}
            <div className="flex items-start gap-2">
              <span className="text-sm font-medium text-muted-foreground min-w-[120px]">
                Your Answer:
              </span>
              <span
                className={`text-sm ${
                  isCorrect ? 'text-green-600 font-medium' : 'text-red-600'
                }`}
              >
                {selectedOption}
              </span>
            </div>

            {/* Correct answer (only show if incorrect) */}
            {!isCorrect && (
              <div className="flex items-start gap-2">
                <span className="text-sm font-medium text-muted-foreground min-w-[120px]">
                  Correct Answer:
                </span>
                <span className="text-sm text-green-600 font-medium">
                  {correctOption}
                </span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
