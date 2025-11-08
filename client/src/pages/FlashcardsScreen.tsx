import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { useLocation } from "wouter";

export default function FlashcardsScreen() {
  const [, setLocation] = useLocation();
  const [isGenerating, setIsGenerating] = useState(true);
  const [currentCard, setCurrentCard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  useState(() => {
    setTimeout(() => setIsGenerating(false), 2000);
  });

  const flashcards = [
    {
      question: "What is the time complexity of Bubble Sort in the worst case?",
      answer: "O(n²) - When the array is sorted in reverse order, requiring maximum comparisons and swaps"
    },
    {
      question: "Is Bubble Sort a stable sorting algorithm?",
      answer: "Yes - Bubble Sort maintains the relative order of equal elements"
    },
    {
      question: "What is the space complexity of Bubble Sort?",
      answer: "O(1) - It's an in-place sorting algorithm that requires only constant extra space"
    },
    {
      question: "When does Bubble Sort perform best?",
      answer: "O(n) - When the array is already sorted or nearly sorted"
    }
  ];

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
    console.log('Flashcards completed');
    setLocation('/phase1-dashboard');
  };

  if (isGenerating) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardContent className="p-12 text-center space-y-6">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <div className="space-y-2">
              <h3 className="text-xl font-semibold font-heading">Creating Flashcards</h3>
              <p className="text-muted-foreground">
                AI is generating key concepts for you to review...
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const card = flashcards[currentCard];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-6 py-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold font-heading">Review Flashcards</h1>
            <p className="text-sm text-muted-foreground">
              Card {currentCard + 1} of {flashcards.length}
            </p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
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
                    <p className="text-2xl font-heading leading-relaxed">{card.question}</p>
                    <p className="text-sm text-muted-foreground">Click to reveal answer</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="absolute w-full h-full backface-hidden [transform:rotateY(180deg)] bg-primary text-primary-foreground border-primary">
                <CardContent className="flex items-center justify-center h-full p-8 text-center">
                  <div className="space-y-4">
                    <p className="text-sm font-medium uppercase tracking-wide opacity-90">Answer</p>
                    <p className="text-xl font-heading leading-relaxed">{card.answer}</p>
                    <p className="text-sm opacity-75">Click to flip back</p>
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
              data-testid="button-prev"
            >
              <ChevronLeft className="mr-2 h-5 w-5" />
              Previous
            </Button>

            <div className="text-sm text-muted-foreground">
              {currentCard + 1} / {flashcards.length}
            </div>

            {currentCard < flashcards.length - 1 ? (
              <Button
                variant="outline"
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
                Finish Review
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
