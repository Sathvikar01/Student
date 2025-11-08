import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Clock, BookOpen, LayoutDashboard, RotateCcw, MessageCircle } from "lucide-react";
import { useLocation } from "wouter";
import { useSession } from "@/lib/session-context";
import type { QuizQuestion } from "@shared/schema";

interface QuizResults {
  score: number;
  accuracyScore: number;
  confidenceScore: number;
  speedScore: number;
  masteryLevel: string;
  recommendation: string;
  correctCount: number;
  totalQuestions: number;
  sessionTime: number;
  quizTime: number;
  questions: QuizQuestion[];
  attempt: {
    id: string;
    answers: Array<{
      questionId: string;
      selectedAnswer: string;
      isCorrect: boolean;
      timeSpent: number;
      confidence: number;
    }>;
  };
}

export default function ResultsScreen() {
  const [, setLocation] = useLocation();
  const { topicTitle, sessionId } = useSession();
  const [results, setResults] = useState<QuizResults | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem('quizResults');
    if (stored) {
      setResults(JSON.parse(stored));
    } else {
      setLocation('/');
    }
  }, [setLocation]);

  if (!results) {
    return null;
  }

  const questions = results.questions;

  const masteryDisplay = results.masteryLevel === "excellent" ? "Excellent!" : 
                         results.masteryLevel === "good" ? "Good Progress" : 
                         "Needs Practice";

  const masteryColorClass = results.masteryLevel === "excellent" ? "text-green-600 dark:text-green-400" : 
                            results.masteryLevel === "good" ? "text-yellow-600 dark:text-yellow-400" : 
                            "text-red-600 dark:text-red-400";

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}m ${secs}s`;
  };

  const formatSeconds = (seconds: number) => {
    return `${seconds}s`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <header className="border-b bg-background/95 backdrop-blur sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <h1 className="text-2xl font-bold font-heading">Quiz Complete!</h1>
          <p className="text-sm text-muted-foreground">Topic: {topicTitle}</p>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Mastery Score Card */}
          <Card className="border-2">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg font-heading flex items-center gap-2">
                    Mastery Score
                  </CardTitle>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-5xl font-bold font-heading">{results.score}%</span>
                  </div>
                </div>
                <Badge variant="outline" className={`${masteryColorClass} border-current text-base px-3 py-1`}>
                  {masteryDisplay}
                </Badge>
              </div>
              <CardDescription className="text-sm mt-3">
                {results.accuracyScore}% accuracy + {results.confidenceScore}% confidence + {results.speedScore}% speed
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="space-y-1">
                  <div className="text-2xl font-bold">{results.accuracyScore}%</div>
                  <div className="text-xs text-muted-foreground">Accuracy</div>
                  <div className="text-xs text-muted-foreground font-mono">(60% weight)</div>
                </div>
                <div className="space-y-1">
                  <div className="text-2xl font-bold">{results.confidenceScore}%</div>
                  <div className="text-xs text-muted-foreground">Confidence</div>
                  <div className="text-xs text-muted-foreground font-mono">(20% weight)</div>
                </div>
                <div className="space-y-1">
                  <div className="text-2xl font-bold">{results.speedScore}%</div>
                  <div className="text-xs text-muted-foreground">Speed</div>
                  <div className="text-xs text-muted-foreground font-mono">(20% weight)</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Simple Score Display */}
          <div className="bg-muted/50 rounded-lg p-6 text-center space-y-2">
            <div className="text-4xl font-bold text-primary">{results.accuracyScore}%</div>
            <div className="text-lg text-muted-foreground">
              {results.correctCount} out of {results.totalQuestions} correct
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-2xl font-bold">{formatTime(results.sessionTime * 1000)}</div>
                <div className="text-sm text-muted-foreground mt-1">Session Time</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-2xl font-bold">{results.accuracyScore}%</div>
                <div className="text-sm text-muted-foreground mt-1">Accuracy</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-2xl font-bold">{formatTime(results.quizTime)}</div>
                <div className="text-sm text-muted-foreground mt-1">Quiz Time</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-2xl font-bold">{results.confidenceScore}%</div>
                <div className="text-sm text-muted-foreground mt-1">Avg. Confidence</div>
              </CardContent>
            </Card>
          </div>

          {/* Results Breakdown */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold font-heading">Results Breakdown:</h2>
            
            <div className="space-y-3">
              {results.attempt.answers.map((answer, index) => {
                const question = questions?.[index];
                const isCorrect = answer.isCorrect;
                
                return (
                  <Card 
                    key={answer.questionId} 
                    className={`border-2 ${isCorrect ? 'bg-green-50/50 dark:bg-green-950/20 border-green-200 dark:border-green-900' : 'bg-red-50/50 dark:bg-red-950/20 border-red-200 dark:border-red-900'}`}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-4">
                        <CardTitle className="text-base font-semibold flex-1">
                          Q{index + 1}: {question?.question || "Question"}
                        </CardTitle>
                        {isCorrect ? (
                          <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0" />
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatSeconds(answer.timeSpent)}
                        </span>
                        <span className="flex items-center gap-1">
                          {answer.confidence}% confidence
                        </span>
                        <Badge variant={isCorrect ? "outline" : "destructive"} className="text-xs">
                          {isCorrect ? "Correct" : "Wrong"}
                        </Badge>
                      </div>
                    </CardHeader>
                    {!isCorrect && question && (
                      <CardContent className="pt-0 space-y-2">
                        <div>
                          <span className="text-sm font-medium">Your answer: </span>
                          <span className="text-sm">{answer.selectedAnswer}</span>
                        </div>
                        <div>
                          <span className="text-sm font-medium text-green-600 dark:text-green-400">Correct answer: </span>
                          <span className="text-sm text-green-600 dark:text-green-400">{question.correctAnswer}</span>
                        </div>
                      </CardContent>
                    )}
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Encouragement Message */}
          {results.score < 60 && (
            <Card className="bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
              <CardContent className="p-6">
                <div className="flex items-start gap-3">
                  <BookOpen className="h-6 w-6 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-1" />
                  <div className="space-y-2">
                    <h3 className="font-semibold">Keep Going! Let's Try a Different Approach</h3>
                    <p className="text-sm text-muted-foreground">
                      Everyone learns differently. Try switching to a different learning mode or review the lesson again to reinforce the concepts.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button 
              variant="outline" 
              size="lg" 
              className="w-full border-2 border-purple-200 dark:border-purple-900 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/20"
              onClick={() => {
                // TODO: Implement Ask AI Explainer functionality
                alert("Ask AI Explainer functionality coming soon!");
              }}
              data-testid="button-ask-ai"
            >
              <MessageCircle className="mr-2 h-5 w-5" />
              Ask AI Explainer About Quiz Questions
            </Button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Button 
                variant="outline" 
                size="lg" 
                className="border-2 border-purple-200 dark:border-purple-900 text-purple-600 dark:text-purple-400"
                onClick={() => {
                  // Clear results and reload quiz
                  sessionStorage.removeItem('quizResults');
                  setLocation('/quiz');
                }}
                data-testid="button-retry"
              >
                <RotateCcw className="mr-2 h-5 w-5" />
                Retry Quiz
              </Button>

              <Button 
                size="lg" 
                className="bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-800"
                onClick={() => setLocation('/phase1-dashboard')}
                data-testid="button-dashboard"
              >
                <LayoutDashboard className="mr-2 h-5 w-5" />
                Back to Dashboard
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
