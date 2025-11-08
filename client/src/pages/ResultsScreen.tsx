import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, XCircle, Clock, TrendingUp, ArrowRight, Lightbulb } from "lucide-react";
import { useLocation } from "wouter";
import { useSession } from "@/lib/session-context";

interface QuizResults {
  score: number;
  masteryLevel: string;
  recommendation: string;
  correctCount: number;
  totalQuestions: number;
  attempt: {
    answers: any[];
  };
}

export default function ResultsScreen() {
  const [, setLocation] = useLocation();
  const { topicTitle } = useSession();
  const [results, setResults] = useState<QuizResults | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem('quizResults');
    if (stored) {
      setResults(JSON.parse(stored));
    } else {
      setLocation('/topic-input');
    }
  }, [setLocation]);

  if (!results) {
    return null;
  }

  const percentage = results.score;
  const masteryDisplay = results.masteryLevel === "excellent" ? "Excellent" :
                         results.masteryLevel === "good" ? "Good" :
                         "Needs Work";
  const masteryColor = results.masteryLevel === "excellent" ? "text-green-600 dark:text-green-400" : 
                       results.masteryLevel === "good" ? "text-yellow-600 dark:text-yellow-400" : 
                       "text-red-600 dark:text-red-400";

  const totalTime = results.attempt.answers.reduce((sum: number, a: any) => sum + a.timeSpent, 0);
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-6 py-4">
          <h1 className="text-2xl font-bold font-heading">Quiz Results</h1>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-primary/10">
              <span className="text-4xl font-bold text-primary font-heading" data-testid="text-score">
                {percentage}%
              </span>
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-bold font-heading">Quiz Complete!</h2>
              <p className={`text-xl font-medium ${masteryColor}`} data-testid="text-mastery-level">
                {masteryDisplay}
              </p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="font-heading">Performance Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-4 p-4 bg-green-500/10 rounded-lg border border-green-500/20">
                  <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
                  <div>
                    <p className="text-sm text-muted-foreground">Correct</p>
                    <p className="text-2xl font-bold" data-testid="text-correct">{results.correctCount}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 bg-red-500/10 rounded-lg border border-red-500/20">
                  <XCircle className="h-8 w-8 text-red-600 dark:text-red-400" />
                  <div>
                    <p className="text-sm text-muted-foreground">Incorrect</p>
                    <p className="text-2xl font-bold" data-testid="text-incorrect">
                      {results.totalQuestions - results.correctCount}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
                  <Clock className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                  <div>
                    <p className="text-sm text-muted-foreground">Time</p>
                    <p className="text-2xl font-bold" data-testid="text-time">{formatTime(totalTime)}</p>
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

          <Card className="border-primary/50 bg-primary/5">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Lightbulb className="h-6 w-6 text-primary" />
                <CardTitle className="font-heading">Next Steps</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base mb-4">{results.recommendation}</CardDescription>
              <Button
                size="lg"
                onClick={() => setLocation('/flashcards')}
                data-testid="button-view-flashcards"
              >
                View Flashcards <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </CardContent>
          </Card>

          <div className="flex justify-center">
            <Button
              variant="outline"
              onClick={() => setLocation('/phase1-dashboard')}
              data-testid="button-dashboard"
            >
              Go to Dashboard
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
