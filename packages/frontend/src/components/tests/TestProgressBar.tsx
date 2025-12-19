import { Progress } from '../ui/progress';

interface TestProgressBarProps {
  current: number;
  total: number;
}

export default function TestProgressBar({ current, total }: TestProgressBarProps) {
  const percentage = (current / total) * 100;

  return (
    <div className="w-full space-y-2">
      <div className="flex justify-between text-sm text-muted-foreground">
        <span>Question {current} of {total}</span>
        <span>{Math.round(percentage)}% Complete</span>
      </div>
      <Progress value={percentage} className="h-2" />
    </div>
  );
}
