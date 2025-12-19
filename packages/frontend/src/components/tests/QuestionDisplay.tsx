import { Card, CardContent } from '../ui/card';

interface Option {
  id: number;
  questionId: number;
  optionText: string;
  orderIndex: number;
}

interface Question {
  id: number;
  testId: number;
  questionText: string;
  orderIndex: number;
  options: Option[];
}

interface QuestionDisplayProps {
  question: Question;
  selectedOptionId?: number;
  onSelectOption: (questionId: number, optionId: number) => void;
  disabled?: boolean;
}

export default function QuestionDisplay({
  question,
  selectedOptionId,
  onSelectOption,
  disabled = false,
}: QuestionDisplayProps) {
  return (
    <div className="space-y-6">
      {/* Question text */}
      <div className="bg-white p-6 rounded-lg border">
        <h2 className="text-xl font-semibold">{question.questionText}</h2>
      </div>

      {/* Options */}
      <div className="space-y-3">
        {question.options.map((option) => (
          <Card
            key={option.id}
            className={`cursor-pointer transition-all ${
              selectedOptionId === option.id
                ? 'ring-2 ring-blue-500 bg-blue-50'
                : 'hover:bg-gray-50'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={() => !disabled && onSelectOption(question.id, option.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                {/* Radio button */}
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    selectedOptionId === option.id
                      ? 'border-blue-500 bg-blue-500'
                      : 'border-gray-300'
                  }`}
                >
                  {selectedOptionId === option.id && (
                    <div className="w-2 h-2 rounded-full bg-white" />
                  )}
                </div>
                {/* Option text */}
                <span className="text-base">{option.optionText}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
