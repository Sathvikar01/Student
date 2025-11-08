import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, TrendingUp, AlertCircle, Lightbulb, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useSession } from "@/lib/session-context";
import type { StudentProfile, LearningSession, QuizAttempt } from "@shared/schema";

interface HistoryItem {
  session: LearningSession;
  attempt: QuizAttempt | null;
}

export default function Phase1Dashboard() {
  const [, setLocation] = useLocation();
  const { userId, topicTitle, clearSession } = useSession();

  const { data: profile, isLoading: profileLoading } = useQuery<StudentProfile>({
    queryKey: ['/api/profiles', userId],
    enabled: !!userId
  });

  const { data: history, isLoading: historyLoading } = useQuery<HistoryItem[]>({
    queryKey: ['/api/profiles', userId, 'history'],
    enabled: !!userId
  });

  const isLoading = profileLoading || historyLoading;

  const getMasteryColor = (score: number) => {
    if (score >= 80) return "text-green-600 dark:text-green-400";
    if (score >= 60) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const currentMastery = profile?.overallMastery || 0;
  const weakAreas = (profile?.weakAreas || []) as { topic: string; score: number }[];
  const completedTopics = (profile?.topicsCompleted || []) as string[];

  const lastSession = history && history.length > 0 ? history[history.length - 1] : null;
  const lastScore = lastSession?.attempt?.score || 0;

  const getRecommendation = () => {
    if (lastScore >= 80) {
      return {
        type: "next_topic",
        message: "You've mastered this topic! Ready for the next challenge.",
        action: "Learn New Topic"
      };
    } else if (lastScore >= 60) {
      return {
        type: "reinforce",
        message: "You're doing well! Let's review the flashcards again for better retention.",
        action: "Review Flashcards"
      };
    } else {
      return {
        type: "relearn",
        message: "Let's try a different learning approach to help you understand better.",
        action: "Try Again with Different Mode"
      };
    }
  };

  const recommendation = getRecommendation();

  const handleStartNew = () => {
    clearSession();
    setLocation('/topic-input');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-6 py-4">
          <h1 className="text-2xl font-bold font-heading">Learning Dashboard</h1>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading">Current Topic Mastery</CardTitle>
              <CardDescription>{topicTitle || 'Your Latest Topic'} - Just completed</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-center">
                <div className="relative inline-flex items-center justify-center">
                  <svg className="transform -rotate-90" width="200" height="200">
                    <circle
                      cx="100"
                      cy="100"
                      r="80"
                      stroke="currentColor"
                      strokeWidth="12"
                      fill="none"
                      className="text-muted"
                    />
                    <circle
                      cx="100"
                      cy="100"
                      r="80"
                      stroke="currentColor"
                      strokeWidth="12"
                      fill="none"
                      strokeDasharray={502}
                      strokeDashoffset={502 - (lastScore / 100) * 502}
                      className={`${getMasteryColor(lastScore)} transition-all duration-500`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-5xl font-bold ${getMasteryColor(lastScore)} font-heading`} data-testid="text-mastery-score">
                      {lastScore}%
                    </span>
                    <span className="text-sm text-muted-foreground">Mastery</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    Overall Understanding
                  </span>
                  <span>{currentMastery}%</span>
                </div>
                <Progress value={currentMastery} className="h-2" />
              </div>

              {completedTopics.length > 0 && (
                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground mb-2">Topics Completed</p>
                  <div className="flex flex-wrap gap-2">
                    {completedTopics.map((topic, index) => (
                      <span 
                        key={index}
                        className="px-3 py-1 bg-primary/10 text-primary text-sm rounded-full"
                        data-testid={`badge-topic-${index}`}
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {weakAreas.length > 0 && (
            <Card className="border-yellow-500/50">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <AlertCircle className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                  <CardTitle className="font-heading">Areas to Improve</CardTitle>
                </div>
                <CardDescription>Topics where you scored below 70%</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {weakAreas.map((area, index) => (
                    <div key={index} className="space-y-2" data-testid={`weak-area-${index}`}>
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{area.topic}</span>
                        <span className={`font-semibold ${getMasteryColor(area.score)}`}>
                          {area.score}%
                        </span>
                      </div>
                      <Progress value={area.score} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="border-primary/50 bg-primary/5">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Lightbulb className="h-6 w-6 text-primary" />
                <CardTitle className="font-heading">Recommended Next Step</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <CardDescription className="text-base">
                {recommendation.message}
              </CardDescription>
              <Button
                size="lg"
                onClick={handleStartNew}
                data-testid="button-start-new"
              >
                {recommendation.action} <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </CardContent>
          </Card>

          {history && history.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="font-heading">Learning History</CardTitle>
                <CardDescription>Your recent learning sessions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {history.slice().reverse().map((item, index) => (
                    <div 
                      key={index}
                      className="flex items-center justify-between p-4 rounded-lg border hover-elevate"
                      data-testid={`history-item-${index}`}
                    >
                      <div className="flex-1">
                        <p className="font-medium">{item.session.topicTitle}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.session.learningMode === 'visual' ? 'Visual' : 'Explainer'} Mode
                        </p>
                      </div>
                      {item.attempt && (
                        <div className="text-right">
                          <p className={`text-2xl font-bold ${getMasteryColor(item.attempt.score)}`}>
                            {item.attempt.score}%
                          </p>
                          <p className="text-xs text-muted-foreground">{item.attempt.masteryLevel}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
