import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TextShimmer } from "@/components/ui/text-shimmer";
import { Loader2, Check } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useSession } from "@/lib/session-context";
import { useToast } from "@/hooks/use-toast";
import { FlipCard } from "@/components/FlipCard";
import { CardDeckOverlay } from "@/components/CardDeckOverlay";
import { motion } from "framer-motion";
import type { Flashcard, FlashcardItem, LearningSession } from "@shared/schema";

export default function FlashcardsScreen() {
  const [, setLocation] = useLocation();
  const { sessionId, topicTitle, collectionId, lessonId, userId } = useSession();
  const { toast } = useToast();
  const [currentCard, setCurrentCard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);

  // Redirect if no session (must be before conditional returns)
  useEffect(() => {
    if (!sessionId) {
      setLocation('/');
    }
  }, [sessionId, setLocation]);

  const { data: session } = useQuery<LearningSession>({
    queryKey: ['/api/sessions', sessionId],
    enabled: !!sessionId
  });

  const { data: flashcardsData, isLoading: isGenerating, error } = useQuery<Flashcard>({
    queryKey: ['/api/sessions', sessionId, 'generate-flashcards'],
    queryFn: async () => {
      const response = await apiRequest('POST', `/api/sessions/${sessionId}/generate-flashcards`, undefined);
      return await response.json() as Flashcard;
    },
    retry: 1
  });

  const completeLessonMutation = useMutation({
    mutationFn: async () => {
      if (!sessionId || !lessonId) throw new Error('No session or lesson ID');
      const response = await apiRequest('PUT', `/api/lessons/${lessonId}/complete`, { 
        userId,
        sessionId,
        timeSpent: session?.timeSpent || 0,
        comprehensionScore: 100
      });
      return await response.json();
    },
    onSuccess: () => {
      if (collectionId) {
        queryClient.invalidateQueries({ queryKey: ['/api/collections', collectionId] });
        setTimeout(() => {
          setLocation(`/collections/${collectionId}`);
        }, 100);
      }
    },
    onError: (error) => {
      console.error('Failed to complete lesson:', error);
      toast({
        title: "Error",
        description: "Failed to mark lesson as complete.",
        variant: "destructive"
      });
    }
  });

  useEffect(() => {
    if (error) {
      toast({
        title: "Error",
        description: "Failed to generate flashcards. Please try again.",
        variant: "destructive"
      });
      setTimeout(() => setLocation('/results'), 2000);
    }
  }, [error, toast, setLocation]);

  useEffect(() => {
    if (flashcardsData && !isGenerating) {
      setTimeout(() => setShowOverlay(true), 300);
    }
  }, [flashcardsData, isGenerating]);

  // Early return after all hooks - fixes Rules of Hooks violation
  if (!sessionId) {
    return null;
  }

  if (isGenerating || !flashcardsData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/5 flex items-center justify-center p-6">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="w-full max-w-md border-2">
            <CardContent className="p-12 text-center space-y-6">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <Loader2 className="h-12 w-12 text-primary mx-auto" data-testid="loader-generating" />
              </motion.div>
              <div className="space-y-2">
                <TextShimmer as="h3" className="text-xl font-semibold font-heading">
                  Creating Your Flashcards
                </TextShimmer>
                <p className="text-muted-foreground">
                  Preparing key concepts for you to master...
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  const flashcards = flashcardsData.cards as FlashcardItem[];
  const card = flashcards[currentCard];

  const handleNext = () => {
    if (currentCard < flashcards.length - 1) {
      setCurrentCard(currentCard + 1);
      setIsFlipped(false);
    }
  };

  const handlePrev = () => {
    if (currentCard > 0) {
      setCurrentCard(currentCard - 1);
      setIsFlipped(false);
    }
  };

  const handleReset = () => {
    setCurrentCard(0);
    setIsFlipped(false);
  };

  const handleFinish = () => {
    if (collectionId && lessonId) {
      completeLessonMutation.mutate();
    } else {
      setLocation('/phase1-dashboard');
    }
  };

  const handleClose = () => {
    setShowOverlay(false);
    setTimeout(() => handleFinish(), 300);
  };

  return (
    <div className="h-screen bg-gradient-to-br from-background via-primary/5 to-accent/5 flex items-center justify-center">
      <CardDeckOverlay
        isOpen={showOverlay}
        onClose={handleClose}
        currentIndex={currentCard}
        totalCards={flashcards.length}
        onNext={handleNext}
        onPrevious={handlePrev}
        onReset={handleReset}
        title={`${topicTitle} Flashcards`}
        showControls={true}
      >
        <FlipCard
          isFlipped={isFlipped}
          onFlip={setIsFlipped}
          front={
            <div className="flex flex-col items-center justify-center h-full space-y-4">
              <div className="inline-block px-4 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium uppercase tracking-wider mb-2">
                Question
              </div>
              <p className="text-2xl sm:text-3xl font-heading leading-relaxed px-4" data-testid="text-question">
                {card.question}
              </p>
              <p className="text-sm text-muted-foreground mt-auto">Tap to reveal answer</p>
            </div>
          }
          back={
            <div className="flex flex-col items-center justify-center h-full space-y-4">
              <div className="inline-block px-4 py-1 rounded-full bg-success/10 text-success text-xs font-medium uppercase tracking-wider mb-2 flex items-center gap-2">
                <Check className="h-3 w-3" />
                Answer
              </div>
              <p className="text-xl sm:text-2xl leading-relaxed px-4" data-testid="text-answer">
                {card.answer}
              </p>
              <p className="text-sm text-muted-foreground mt-auto">Tap to see question again</p>
            </div>
          }
          className="w-full h-full"
        />
      </CardDeckOverlay>

      {currentCard === flashcards.length - 1 && (
        <motion.div
          className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-[60]"
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, type: "spring", damping: 15 }}
        >
          <Button
            size="lg"
            onClick={handleFinish}
            className="shadow-xl"
            data-testid="button-finish"
            disabled={completeLessonMutation.isPending}
          >
            {completeLessonMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Completing lesson...
              </>
            ) : (
              <>
                <Check className="mr-2 h-5 w-5" />
                Finish Review
              </>
            )}
          </Button>
        </motion.div>
      )}
    </div>
  );
}
