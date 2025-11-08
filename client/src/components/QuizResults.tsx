import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, XCircle, Clock, TrendingUp, ArrowRight, RotateCcw } from "lucide-react";

interface QuizResultsProps {
  score: number;
  totalQuestions: number;
  timeSpent: string;
  correctAnswers: number;
  onContinue?: () => void;
  onRetry?: () => void;
}

export default function QuizResults({ 
  score, 
  totalQuestions, 
  timeSpent, 
  correctAnswers,
  onContinue,
  onRetry 
}: QuizResultsProps) {
  const percentage = Math.round((score / totalQuestions) * 100);
  const incorrectAnswers = totalQuestions - correctAnswers;
  
  const getMasteryLevel = () => {
    if (percentage >= 80) return { 
      level: "Excellent", 
      message: "You've mastered this topic! Ready for the next challenge?",
      color: "text-green-600 dark:text-green-400"
    };
    if (percentage >= 60) return { 
      level: "Good", 
      message: "You're on the right track. Let's reinforce with a few more questions.",
      color: "text-yellow-600 dark:text-yellow-400"
    };
    return { 
      level: "Needs Work", 
      message: "Let's try a different approach to help you understand better.",
      color: "text-red-600 dark:text-red-400"
    };
  };

  const mastery = getMasteryLevel();

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-primary/10">
          <span className="text-4xl font-bold text-primary font-heading" data-testid="text-score">
            {percentage}%
          </span>
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-bold font-heading">Quiz Complete!</h2>
          <p className={`text-xl font-medium ${mastery.color}`} data-testid="text-mastery-level">
            {mastery.level}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Performance Breakdown</CardTitle>
          <CardDescription>{mastery.message}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-4 p-4 bg-green-500/10 rounded-lg border border-green-500/20">
              <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
              <div>
                <p className="text-sm text-muted-foreground">Correct</p>
                <p className="text-2xl font-bold" data-testid="text-correct">{correctAnswers}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 bg-red-500/10 rounded-lg border border-red-500/20">
              <XCircle className="h-8 w-8 text-red-600 dark:text-red-400" />
              <div>
                <p className="text-sm text-muted-foreground">Incorrect</p>
                <p className="text-2xl font-bold" data-testid="text-incorrect">{incorrectAnswers}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
              <Clock className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              <div>
                <p className="text-sm text-muted-foreground">Time</p>
                <p className="text-2xl font-bold" data-testid="text-time">{timeSpent}</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Mastery Score
              </span>
              <span className="text-sm font-medium">{percentage}%</span>
            </div>
            <Progress value={percentage} className="h-3" />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button
          variant="outline"
          className="flex-1"
          onClick={onRetry}
          data-testid="button-retry"
        >
          <RotateCcw className="mr-2 h-5 w-5" />
          Try Again
        </Button>
        <Button
          className="flex-1"
          onClick={onContinue}
          data-testid="button-continue"
        >
          Continue Learning
          <ArrowRight className="ml-2 h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
