import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { TextShimmer } from "@/components/ui/text-shimmer";
import { ArrowRight, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useSession } from "@/lib/session-context";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/ThemeToggle";
import { motion } from "framer-motion";
import type { Quiz, QuizQuestion, QuizAnswer, LearningSession } from "@shared/schema";

export default function QuizScreen() {
  const [location, setLocation] = useLocation();
  const { sessionId, topicTitle } = useSession();
  const { toast } = useToast();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const [confidence, setConfidence] = useState<number>(50);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [quizStartTime] = useState(Date.now());

  const isRetry = location.includes('retry=true');

  useEffect(() => {
    if (!sessionId) {
      setLocation('/');
    }
  }, [sessionId, setLocation]);

  const { data: session } = useQuery<LearningSession>({
    queryKey: ['/api/sessions', sessionId],
    enabled: !!sessionId
  });

  if (!sessionId) {
    return null;
  }

  const { data: quiz, isLoading: isGenerating, error } = useQuery<Quiz>({
    queryKey: ['/api/sessions', sessionId, 'generate-quiz', isRetry ? 'retry' : 'normal'],
    queryFn: async () => {
      const response = await apiRequest('POST', `/api/sessions/${sessionId}/generate-quiz`, { force: isRetry });
      return await response.json() as Quiz;
    },
    retry: 1
  });

  const submitQuizMutation = useMutation({
    mutationFn: async (finalAnswers: QuizAnswer[]) => {
      if (!quiz) throw new Error('No quiz found');
      
      const quizTime = Date.now() - quizStartTime;
      const sessionTime = session?.timeSpent || 0;
      
      const response = await apiRequest('POST', `/api/quizzes/${quiz.id}/submit`, { 
        answers: finalAnswers,
        sessionTime,
        quizTime
      });
      return await response.json();
    },
    onSuccess: (result) => {
      sessionStorage.setItem('quizResults', JSON.stringify(result));
      setLocation('/results');
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to submit quiz. Please try again.",
        variant: "destructive"
      });
      console.error('Failed to submit quiz:', error);
    }
  });

  useEffect(() => {
    if (error) {
      toast({
        title: "Error",
        description: "Failed to generate quiz. Please try again.",
        variant: "destructive"
      });
      setTimeout(() => setLocation('/'), 2000);
    }
  }, [error, toast, setLocation]);

  if (isGenerating || !quiz) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardContent className="p-12 text-center space-y-6">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" data-testid="loader-generating" />
            <div className="space-y-2">
              <TextShimmer as="h3" className="text-xl font-semibold font-heading">
                Generating Your Quiz
              </TextShimmer>
              <p className="text-muted-foreground">
                AI is creating personalized questions based on what you just learned...
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const questions = quiz.questions as QuizQuestion[];
  const currentQuestion = questions[currentQuestionIndex];
  const totalQuestions = questions.length;
  const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100;

  const handleNext = () => {
    if (!selectedAnswer) return;

    const timeSpent = Math.round((Date.now() - questionStartTime) / 1000);
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;

    const answer: QuizAnswer = {
      questionId: currentQuestion.id,
      selectedAnswer,
      isCorrect,
      timeSpent,
      confidence
    };

    const newAnswers = [...answers, answer];
    setAnswers(newAnswers);

    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer("");
      setConfidence(50);
      setQuestionStartTime(Date.now());
    } else {
      submitQuizMutation.mutate(newAnswers);
    }
  };

  return (
    <div className="h-screen bg-gradient-to-br from-background via-primary/5 to-accent/5 flex flex-col overflow-hidden relative">
      {/* Animated background blobs */}
      <motion.div
        className="absolute top-0 right-0 w-96 h-96 bg-success/10 rounded-full blur-3xl pointer-events-none"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      <motion.div
        className="absolute bottom-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none"
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.5, 0.3, 0.5],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      
      <header className="border-b bg-background/95 backdrop-blur z-10 flex-shrink-0">
        <div className="container mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="space-y-1 min-w-0 flex-1">
              <h1 className="text-lg sm:text-2xl font-bold font-heading truncate" data-testid="text-topic-title">{topicTitle || 'Quiz'}</h1>
              <p className="text-xs sm:text-sm text-muted-foreground">Test your understanding</p>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-8">
        <div className="max-w-2xl mx-auto space-y-6 sm:space-y-8">
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs sm:text-sm">
              <span className="text-muted-foreground" data-testid="text-question-counter">
                Question {currentQuestionIndex + 1} of {totalQuestions}
              </span>
              <span className="font-medium">{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} data-testid="progress-quiz" />
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base sm:text-xl font-heading leading-relaxed" data-testid="text-question">
                {currentQuestion.question}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <RadioGroup value={selectedAnswer} onValueChange={setSelectedAnswer}>
                <div className="space-y-3">
                  {currentQuestion.options.map((option, index) => (
                    <div
                      key={index}
                      className={`flex items-center space-x-3 p-4 rounded-lg border-2 cursor-pointer hover-elevate transition-all ${
                        selectedAnswer === option ? 'border-primary bg-primary/5' : 'border-border'
                      }`}
                      onClick={() => setSelectedAnswer(option)}
                      data-testid={`option-${index}`}
                    >
                      <RadioGroupItem value={option} id={`option-${index}`} />
                      <Label 
                        htmlFor={`option-${index}`} 
                        className="flex-1 cursor-pointer text-base"
                      >
                        {option}
                      </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>

              <div className="space-y-3 pt-4 border-t">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">How confident are you in your answer?</Label>
                  <span className="text-sm font-semibold text-primary" data-testid="text-confidence">{confidence}%</span>
                </div>
                <Slider
                  value={[confidence]}
                  onValueChange={(values) => setConfidence(values[0])}
                  min={0}
                  max={100}
                  step={5}
                  data-testid="slider-confidence"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Not confident</span>
                  <span>Very confident</span>
                </div>
              </div>

              <Button
                className="w-full"
                size="lg"
                onClick={handleNext}
                disabled={!selectedAnswer || submitQuizMutation.isPending}
                data-testid="button-submit"
              >
                {submitQuizMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Submitting...
                  </>
                ) : currentQuestionIndex === totalQuestions - 1 ? (
                  <>
                    Submit Quiz <ArrowRight className="ml-2 h-5 w-5" />
                  </>
                ) : (
                  <>
                    Next Question <ArrowRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
      </main>
    </div>
  );
}
