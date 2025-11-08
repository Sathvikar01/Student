import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TextShimmer } from "@/components/ui/text-shimmer";
import { ArrowRight, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useSession } from "@/lib/session-context";
import { useToast } from "@/hooks/use-toast";
import type { Flashcard, FlashcardItem } from "@shared/schema";

export default function FlashcardsScreen() {
  const [, setLocation] = useLocation();
  const { sessionId, topicTitle } = useSession();
  const { toast } = useToast();
  const [currentCard, setCurrentCard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  if (!sessionId) {
    useEffect(() => {
      setLocation('/');
    }, [setLocation]);
    return null;
  }

  const { data: flashcardsData, isLoading: isGenerating, error } = useQuery<Flashcard>({
    queryKey: ['/api/sessions', sessionId, 'generate-flashcards'],
    queryFn: async () => {
      const response = await apiRequest('POST', `/api/sessions/${sessionId}/generate-flashcards`, undefined);
      return await response.json() as Flashcard;
    },
    retry: 1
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

  if (isGenerating || !flashcardsData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardContent className="p-12 text-center space-y-6">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" data-testid="loader-generating" />
            <div className="space-y-2">
              <TextShimmer as="h3" className="text-xl font-semibold font-heading">
                Creating Flashcards
              </TextShimmer>
              <p className="text-muted-foreground">
                AI is generating key concepts for you to review...
              </p>
            </div>
          </CardContent>
        </Card>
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

  const handleFinish = () => {
    setLocation('/phase1-dashboard');
  };

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      <header className="border-b flex-shrink-0">
        <div className="container mx-auto px-6 py-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold font-heading">Review Flashcards</h1>
            <p className="text-sm text-muted-foreground">
              Card {currentCard + 1} of {flashcards.length} - {topicTitle}
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="container mx-auto px-6 py-8">
        <div className="max-w-3xl mx-auto space-y-8">
          <div 
            className="perspective-1000 cursor-pointer aspect-video"
            onClick={() => setIsFlipped(!isFlipped)}
            data-testid="flashcard"
          >
            <div 
              className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${
                isFlipped ? '[transform:rotateY(180deg)]' : ''
              }`}
            >
              <Card className="absolute w-full h-full backface-hidden hover-elevate">
                <CardContent className="flex items-center justify-center h-full p-8 text-center">
                  <div className="space-y-4">
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Question</p>
                    <p className="text-2xl font-heading leading-relaxed" data-testid="text-question">{card.question}</p>
                    <p className="text-sm text-muted-foreground">Click to reveal answer</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="absolute w-full h-full backface-hidden [transform:rotateY(180deg)] hover-elevate">
                <CardContent className="flex items-center justify-center h-full p-8 text-center">
                  <div className="space-y-4">
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Answer</p>
                    <p className="text-xl leading-relaxed" data-testid="text-answer">{card.answer}</p>
                    <p className="text-sm text-muted-foreground">Click to see question</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <Button
              variant="outline"
              onClick={handlePrev}
              disabled={currentCard === 0}
              data-testid="button-previous"
            >
              <ChevronLeft className="mr-2 h-5 w-5" />
              Previous
            </Button>

            <div className="flex gap-2">
              {flashcards.map((_, index) => (
                <div
                  key={index}
                  className={`h-2 w-2 rounded-full transition-colors ${
                    index === currentCard ? 'bg-primary' : 'bg-muted'
                  }`}
                  data-testid={`indicator-${index}`}
                />
              ))}
            </div>

            {currentCard < flashcards.length - 1 ? (
              <Button
                onClick={handleNext}
                data-testid="button-next"
              >
                Next
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            ) : (
              <Button
                onClick={handleFinish}
                data-testid="button-finish"
              >
                Finish
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            )}
          </div>
        </div>
        </div>
      </main>
    </div>
  );
}
