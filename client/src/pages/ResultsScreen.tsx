import { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CheckCircle2, XCircle, Clock, BookOpen, LayoutDashboard, RotateCcw, MessageCircle, Send, Loader2, X, Sparkles } from "lucide-react";
import { useLocation } from "wouter";
import { useSession } from "@/lib/session-context";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ThemeToggle } from "@/components/ThemeToggle";
import { motion } from "framer-motion";
import type { QuizQuestion, ChatMessage } from "@shared/schema";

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
  const { topicTitle, sessionId, userId, collectionId, lessonId } = useSession();
  const [results, setResults] = useState<QuizResults | null>(null);
  const [isExplainerOpen, setIsExplainerOpen] = useState(false);
  const [explainerChatHistory, setExplainerChatHistory] = useState<ChatMessage[]>([]);
  const [userMessage, setUserMessage] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Fetch collection data to determine if this is the last lesson
  const { data: collectionData } = useQuery({
    queryKey: ['/api/collections', collectionId],
    enabled: !!collectionId,
  });

  useEffect(() => {
    const stored = sessionStorage.getItem('quizResults');
    if (stored) {
      setResults(JSON.parse(stored));
    } else {
      setLocation('/');
    }
  }, [setLocation]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [explainerChatHistory]);

  const completeLessonMutation = useMutation({
    mutationFn: async () => {
      if (!sessionId || !lessonId) throw new Error('No session or lesson ID');
      const response = await apiRequest('PUT', `/api/lessons/${lessonId}/complete`, { 
        userId,
        sessionId,
        timeSpent: results?.sessionTime || 0,
        comprehensionScore: results?.score || 0
      });
      return await response.json();
    },
    onSuccess: () => {
      if (collectionId) {
        // Invalidate the collection query to refetch fresh data
        queryClient.invalidateQueries({ queryKey: ['/api/collections', collectionId] });
        sessionStorage.removeItem('quizResults');
        setTimeout(() => {
          setLocation(`/collections/${collectionId}`);
        }, 100);
      }
    },
    onError: (error) => {
      console.error('Failed to complete lesson:', error);
    }
  });

  const explainerChatMutation = useMutation({
    mutationFn: async (message: string) => {
      if (!sessionId) throw new Error('No session ID');
      const response = await apiRequest('POST', `/api/sessions/${sessionId}/explainer-chat`, { 
        message,
        history: explainerChatHistory 
      });
      return await response.json() as { response: string };
    },
    onSuccess: (data, message) => {
      setExplainerChatHistory(prev => [
        ...prev,
        { role: 'user' as const, content: message, timestamp: Date.now() },
        { role: 'assistant' as const, content: data.response, timestamp: Date.now() }
      ]);
      setUserMessage("");
    },
    onError: (error) => {
      console.error('Explainer chat error:', error);
    }
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userMessage.trim() || explainerChatMutation.isPending) return;
    explainerChatMutation.mutate(userMessage);
  };

  const handleCloseExplainer = () => {
    setIsExplainerOpen(false);
    setExplainerChatHistory([]);
    setUserMessage("");
  };

  if (!results) {
    return null;
  }

  // Determine if this is the last lesson in the collection
  const lessons = (collectionData as any)?.lessons || [];
  const isLastLesson = lessons.length > 0 
    ? (() => {
        const currentLessonIndex = lessons.findIndex((lesson: any) => lesson.id === lessonId);
        return currentLessonIndex === lessons.length - 1;
      })()
    : false;

  const questions = results.questions;

  const handleOpenExplainer = async () => {
    setExplainerChatHistory([]);
    setIsExplainerOpen(true);
    
    const wrongAnswers = results.attempt.answers.filter(a => !a.isCorrect);
    
    let contextMessage = `I just completed a quiz on "${topicTitle}" and got ${results.score}% mastery score (${results.accuracyScore}% accuracy, ${results.confidenceScore}% confidence, ${results.speedScore}% speed). I answered ${results.correctCount}/${results.totalQuestions} questions correctly.\n\n`;
    
    if (wrongAnswers.length > 0) {
      contextMessage += `Here are the ${wrongAnswers.length} question${wrongAnswers.length > 1 ? 's' : ''} I got wrong:\n\n`;
      
      wrongAnswers.forEach((answer, idx) => {
        const question = questions?.find(q => q.id === answer.questionId);
        if (question) {
          contextMessage += `Question ${questions.indexOf(question) + 1}: ${question.question}\n`;
          contextMessage += `Options: ${question.options.join(', ')}\n`;
          contextMessage += `My answer: ${answer.selectedAnswer}\n`;
          contextMessage += `Correct answer: ${question.correctAnswer}\n`;
          contextMessage += `My confidence: ${answer.confidence}%\n`;
          contextMessage += `Time spent: ${answer.timeSpent} seconds\n`;
          if (question.explanation) {
            contextMessage += `Explanation: ${question.explanation}\n`;
          }
          contextMessage += '\n';
        }
      });
      
      contextMessage += `Can you help me understand what I got wrong and how to approach these concepts correctly?`;
    } else {
      contextMessage += `I got all questions correct! Here's a summary:\n\n`;
      results.attempt.answers.forEach((answer, idx) => {
        const question = questions?.[idx];
        if (question) {
          contextMessage += `Q${idx + 1}: ${question.question}\n`;
          contextMessage += `My answer: ${answer.selectedAnswer} (correct)\n`;
          contextMessage += `Confidence: ${answer.confidence}%\n\n`;
        }
      });
      contextMessage += `Can you help me deepen my understanding of these concepts?`;
    }
    
    setTimeout(() => {
      explainerChatMutation.mutate(contextMessage);
    }, 300);
  };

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
    <div className="h-screen bg-gradient-to-br from-background via-primary/5 to-accent/5 flex flex-col overflow-hidden relative">
      {/* Animated background elements */}
      <motion.div
        className="absolute top-20 right-0 w-96 h-96 bg-success/10 rounded-full blur-3xl pointer-events-none"
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{
          duration: 9,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      <motion.div
        className="absolute bottom-20 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none"
        animate={{
          scale: [1.3, 1, 1.3],
          opacity: [0.4, 0.2, 0.4],
        }}
        transition={{
          duration: 9,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      
      <header className="border-b bg-background/95 backdrop-blur z-10 flex-shrink-0">
        <div className="container mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h1 className="text-lg sm:text-2xl font-bold font-heading">Quiz Complete!</h1>
              <p className="text-xs sm:text-sm text-muted-foreground truncate">Topic: {topicTitle}</p>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-8">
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

          {/* Quiz Review Mode - Detailed Breakdown */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold font-heading">Quiz Review - All Questions</h2>
            
            <div className="space-y-4">
              {results.attempt.answers.map((answer, index) => {
                const question = questions?.[index];
                const isCorrect = answer.isCorrect;
                
                if (!question) return null;
                
                return (
                  <Card 
                    key={answer.questionId} 
                    className={`border-2 ${isCorrect ? 'bg-green-50/50 dark:bg-green-950/20 border-green-200 dark:border-green-900' : 'bg-red-50/50 dark:bg-red-950/20 border-red-200 dark:border-red-900'}`}
                    data-testid={`review-question-${index}`}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-4">
                        <CardTitle className="text-base font-semibold flex-1">
                          Q{index + 1}: {question.question}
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
                    
                    <CardContent className="pt-0 space-y-4">
                      {/* All Options with Highlighting */}
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-muted-foreground">Options:</p>
                        <div className="space-y-2">
                          {question.options.map((option, optionIndex) => {
                            const isUserAnswer = option === answer.selectedAnswer;
                            const isCorrectAnswer = option === question.correctAnswer;
                            
                            let optionClass = "bg-secondary text-secondary-foreground border border-secondary-border";
                            let icon = null;
                            
                            if (isCorrectAnswer && isUserAnswer && isCorrect) {
                              // User selected correct answer
                              optionClass = "bg-green-600/10 text-green-700 dark:text-green-300 border border-green-600/30";
                              icon = <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />;
                            } else if (isCorrectAnswer) {
                              // Correct answer (not selected by user or user was wrong)
                              optionClass = "bg-green-600/10 text-green-700 dark:text-green-300 border border-green-600/30";
                              icon = <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />;
                            } else if (isUserAnswer && !isCorrect) {
                              // User's incorrect answer
                              optionClass = "bg-red-600/10 text-red-700 dark:text-red-300 border border-red-600/30";
                              icon = <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />;
                            }
                            
                            return (
                              <div
                                key={optionIndex}
                                className={`flex items-center gap-3 p-3 rounded-md ${optionClass}`}
                                data-testid={`option-${index}-${optionIndex}`}
                              >
                                {icon}
                                <span className="flex-1 text-sm">{option}</span>
                                {isUserAnswer && (
                                  <Badge variant="secondary" className="text-xs">Your Answer</Badge>
                                )}
                                {isCorrectAnswer && (
                                  <Badge variant="secondary" className="text-xs bg-green-600/20 text-green-700 dark:text-green-300 border-0">Correct</Badge>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      
                      {/* Explanation */}
                      {question.explanation && (
                        <div className="bg-muted/60 rounded-md p-4 space-y-1">
                          <p className="text-sm font-semibold">Explanation:</p>
                          <p className="text-sm text-muted-foreground" data-testid={`explanation-${index}`}>
                            {question.explanation}
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Encouragement Message */}
          {results.score < 60 && (
            <Card className="border-2 border-primary/30 bg-primary/5">
              <CardContent className="p-6">
                <div className="flex items-start gap-3">
                  <BookOpen className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                  <div className="space-y-2">
                    <h3 className="font-semibold font-heading">Learning takes practice</h3>
                    <p className="text-sm text-muted-foreground">
                      This topic is challenging, and that's okay! Try reviewing the lesson again, or ask the AI Explainer for help with specific concepts. You've got this!
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {results.score >= 60 && results.score < 85 && (
            <Card className="border-2 border-success/30 bg-success/5">
              <CardContent className="p-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-success flex-shrink-0 mt-1" />
                  <div className="space-y-2">
                    <h3 className="font-semibold font-heading">Nice work!</h3>
                    <p className="text-sm text-muted-foreground">
                      You're making solid progress. Review the questions you missed to strengthen your understanding even more.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {results.score >= 85 && (
            <Card className="border-2 border-accent/30 bg-accent/5">
              <CardContent className="p-6">
                <div className="flex items-start gap-3">
                  <Sparkles className="h-6 w-6 text-accent-text dark:text-accent flex-shrink-0 mt-1" />
                  <div className="space-y-2">
                    <h3 className="font-semibold font-heading">Excellent work!</h3>
                    <p className="text-sm text-muted-foreground">
                      You've really mastered this topic. Ready for the next challenge?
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
              className="w-full border-2"
              onClick={handleOpenExplainer}
              data-testid="button-ask-ai"
            >
              <MessageCircle className="mr-2 h-5 w-5" />
              Get help from AI Explainer
            </Button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Button 
                variant="outline" 
                size="lg" 
                className="border-2"
                onClick={() => {
                  sessionStorage.removeItem('quizResults');
                  setLocation('/quiz-screen?retry=true');
                }}
                data-testid="button-retry"
              >
                <RotateCcw className="mr-2 h-5 w-5" />
                Try quiz again
              </Button>

              {collectionId && lessonId ? (
                <Button 
                  size="lg" 
                  className="bg-success hover:bg-success/90 text-success-foreground"
                  onClick={() => completeLessonMutation.mutate()}
                  disabled={completeLessonMutation.isPending}
                  data-testid="button-complete-lesson"
                >
                  {completeLessonMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Wrapping up...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="mr-2 h-5 w-5" />
                      {isLastLesson ? 'Finish' : "I'm ready for the next lesson"}
                    </>
                  )}
                </Button>
              ) : (
                <Button 
                  size="lg" 
                  onClick={() => setLocation('/phase1-dashboard')}
                  data-testid="button-dashboard"
                >
                  <LayoutDashboard className="mr-2 h-5 w-5" />
                  Back to Dashboard
                </Button>
              )}
            </div>
          </div>
        </div>
        </div>
      </main>

      {/* AI Explainer Dialog */}
      <Dialog open={isExplainerOpen} onOpenChange={handleCloseExplainer}>
        <DialogContent className="max-w-3xl h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              AI Explainer
            </DialogTitle>
            <DialogDescription>
              Ask questions about your quiz results and get personalized explanations
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-4 py-4">
              {explainerChatHistory.length === 0 && !explainerChatMutation.isPending && (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Ask me anything about your quiz results!</p>
                </div>
              )}

              {explainerChatHistory.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  data-testid={`explainer-message-${msg.role}-${idx}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-4 ${
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))}

              {explainerChatMutation.isPending && (
                <div className="flex justify-start">
                  <div className="max-w-[80%] rounded-lg p-4 bg-muted">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>
          </ScrollArea>

          <form onSubmit={handleSendMessage} className="flex gap-2 pt-4 border-t">
            <Input
              value={userMessage}
              onChange={(e) => setUserMessage(e.target.value)}
              placeholder="Ask about specific questions..."
              disabled={explainerChatMutation.isPending}
              data-testid="input-explainer-message"
            />
            <Button
              type="submit"
              disabled={!userMessage.trim() || explainerChatMutation.isPending}
              data-testid="button-send-explainer"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
