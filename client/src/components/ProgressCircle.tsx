import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface ProgressCircleProps {
  score: number;
  label?: string;
  description?: string;
}

export default function ProgressCircle({ score, label = "Mastery Score", description }: ProgressCircleProps) {
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const getColor = () => {
    if (score >= 80) return "text-green-600 dark:text-green-400";
    if (score >= 60) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  return (
    <Card data-testid="card-progress">
      <CardHeader className="text-center">
        <CardTitle className="font-heading">{label}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="flex justify-center">
        <div className="relative inline-flex items-center justify-center">
          <svg className="transform -rotate-90" width="150" height="150">
            <circle
              cx="75"
              cy="75"
              r={radius}
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              className="text-muted"
            />
            <circle
              cx="75"
              cy="75"
              r={radius}
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className={`${getColor()} transition-all duration-500`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`text-4xl font-bold ${getColor()} font-heading`} data-testid="text-score">
              {score}%
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
