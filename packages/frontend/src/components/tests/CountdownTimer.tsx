import { useEffect } from 'react';

interface CountdownTimerProps {
  timeRemaining: number;
  totalTime: number;
  onExpire?: () => void;
}

export default function CountdownTimer({ timeRemaining, totalTime, onExpire }: CountdownTimerProps) {
  // Trigger onExpire when time runs out
  useEffect(() => {
    if (timeRemaining <= 0 && onExpire) {
      onExpire();
    }
  }, [timeRemaining, onExpire]);

  // Calculate circular progress
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const progress = (timeRemaining / totalTime) * circumference;

  // Color coding based on time remaining
  const getColor = () => {
    const percentage = (timeRemaining / totalTime) * 100;
    if (percentage > 50) return 'stroke-green-500';
    if (percentage > 20) return 'stroke-yellow-500';
    return 'stroke-red-500';
  };

  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative w-32 h-32">
        {/* Background circle */}
        <svg className="w-32 h-32 transform -rotate-90">
          <circle
            cx="64"
            cy="64"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="none"
            className="text-gray-200"
          />
          {/* Progress circle */}
          <circle
            cx="64"
            cy="64"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            className={`${getColor()} transition-all duration-1000 ease-linear`}
            strokeLinecap="round"
          />
        </svg>
        {/* Time display */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-bold">{formatTime(timeRemaining)}</span>
        </div>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">Time Remaining</p>
    </div>
  );
}
