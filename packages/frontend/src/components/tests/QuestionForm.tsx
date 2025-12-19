import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Label } from '../ui/label';

interface Option {
  optionText: string;
  isCorrect: boolean;
}

interface QuestionFormData {
  questionText: string;
  options: Option[];
}

interface QuestionFormProps {
  initialData?: QuestionFormData;
  onSubmit: (data: QuestionFormData) => void;
  onCancel?: () => void;
  questionNumber?: number;
}

export default function QuestionForm({
  initialData,
  onSubmit,
  onCancel,
  questionNumber,
}: QuestionFormProps) {
  const [questionText, setQuestionText] = useState(initialData?.questionText || '');
  const [options, setOptions] = useState<Option[]>(
    initialData?.options || [
      { optionText: '', isCorrect: false },
      { optionText: '', isCorrect: false },
    ]
  );

  const addOption = () => {
    if (options.length < 6) {
      setOptions([...options, { optionText: '', isCorrect: false }]);
    }
  };

  const removeOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const updateOption = (index: number, field: keyof Option, value: string | boolean) => {
    const newOptions = [...options];
    newOptions[index] = { ...newOptions[index], [field]: value };
    setOptions(newOptions);
  };

  const markCorrect = (index: number) => {
    const newOptions = options.map((opt, i) => ({
      ...opt,
      isCorrect: i === index,
    }));
    setOptions(newOptions);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!questionText.trim()) {
      alert('Question text is required');
      return;
    }

    if (options.length < 2) {
      alert('At least 2 options are required');
      return;
    }

    if (options.some(opt => !opt.optionText.trim())) {
      alert('All options must have text');
      return;
    }

    const correctCount = options.filter(opt => opt.isCorrect).length;
    if (correctCount !== 1) {
      alert('Exactly one option must be marked as correct');
      return;
    }

    onSubmit({ questionText, options });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {questionNumber ? `Question ${questionNumber}` : 'New Question'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Question text */}
          <div className="space-y-2">
            <Label htmlFor="questionText">Question Text</Label>
            <Input
              id="questionText"
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Enter your question"
              required
            />
          </div>

          {/* Options */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Answer Options</Label>
              {options.length < 6 && (
                <Button type="button" variant="outline" size="sm" onClick={addOption}>
                  + Add Option
                </Button>
              )}
            </div>

            {options.map((option, index) => (
              <div key={index} className="flex items-start gap-2">
                {/* Correct answer radio */}
                <div className="flex items-center pt-2">
                  <input
                    type="radio"
                    name="correctAnswer"
                    checked={option.isCorrect}
                    onChange={() => markCorrect(index)}
                    className="w-4 h-4 cursor-pointer"
                    title="Mark as correct answer"
                  />
                </div>

                {/* Option text */}
                <div className="flex-1">
                  <Input
                    value={option.optionText}
                    onChange={(e) => updateOption(index, 'optionText', e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    required
                    className={option.isCorrect ? 'ring-2 ring-green-500' : ''}
                  />
                </div>

                {/* Remove button */}
                {options.length > 2 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeOption(index)}
                    className="px-3"
                  >
                    ✕
                  </Button>
                )}
              </div>
            ))}

            <p className="text-xs text-muted-foreground">
              Click the radio button to mark the correct answer
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2">
            <Button type="submit">Save Question</Button>
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
