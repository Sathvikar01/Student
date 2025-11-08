import AppHeader from "@/components/AppHeader";
import QuizQuestion from "@/components/QuizQuestion";
import QuizResults from "@/components/QuizResults";
import FlashCard from "@/components/FlashCard";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

export default function Quiz() {
  const [, setLocation] = useLocation();
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [showResults, setShowResults] = useState(false);
  const [showFlashcards, setShowFlashcards] = useState(false);

  const questions = [
    {
      question: "What is the worst-case time complexity of Bubble Sort?",
      options: ["O(n)", "O(n log n)", "O(n²)", "O(2ⁿ)"]
    },
    {
      question: "In Bubble Sort, after each complete pass, which element is guaranteed to be in its correct position?",
      options: [
        "The smallest element",
        "The largest unsorted element",
        "The median element",
        "No element is guaranteed"
      ]
    },
    {
      question: "What is the best-case time complexity of Bubble Sort?",
      options: ["O(1)", "O(n)", "O(n log n)", "O(n²)"]
    }
  ];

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
    }
  ];

  const handleAnswer = () => {
    if (currentQuestion < questions.length) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setShowResults(true);
    }
  };

  const handleContinue = () => {
    setShowFlashcards(true);
  };

  if (showFlashcards) {
    return (
      <div className="min-h-screen bg-background">
        <AppHeader />
        
        <main className="container mx-auto px-6 py-8 space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold font-heading">Review Flashcards</h1>
            <p className="text-xl text-muted-foreground">Reinforce your understanding with key concepts</p>
          </div>

          <div className="space-y-6 max-w-4xl mx-auto">
            {flashcards.map((card, index) => (
              <div key={index}>
                <FlashCard {...card} />
              </div>
            ))}
          </div>

          <div className="flex justify-center pt-6">
            <Button 
              size="lg"
              onClick={() => setLocation('/dashboard')}
              data-testid="button-back-dashboard"
            >
              Back to Dashboard <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </main>
      </div>
    );
  }

  if (showResults) {
    return (
      <div className="min-h-screen bg-background">
        <AppHeader />
        
        <main className="container mx-auto px-6 py-8">
          <QuizResults 
            score={2}
            totalQuestions={3}
            timeSpent="2:15"
            correctAnswers={2}
            onContinue={handleContinue}
            onRetry={() => {
              setCurrentQuestion(1);
              setShowResults(false);
            }}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      
      <main className="container mx-auto px-6 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold font-heading mb-2">Bubble Sort Quiz</h1>
          <p className="text-xl text-muted-foreground">Test your understanding</p>
        </div>

        <QuizQuestion 
          {...questions[currentQuestion - 1]}
          currentQuestion={currentQuestion}
          totalQuestions={questions.length}
          onAnswer={handleAnswer}
          onSkip={handleAnswer}
        />
      </main>
    </div>
  );
}
