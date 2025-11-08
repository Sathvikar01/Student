import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, Clock } from "lucide-react";
import { useLocation } from "wouter";
import VisualCanvas from "@/components/VisualCanvas";
import ExplainerContent from "@/components/ExplainerContent";

export default function LearningScreen() {
  const [, setLocation] = useLocation();
  const [mode] = useState<"visual" | "explainer">("visual");
  const [timeSpent, setTimeSpent] = useState(0);

  useState(() => {
    const timer = setInterval(() => {
      setTimeSpent((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  });

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleContinue = () => {
    console.log('Learning completed, time spent:', timeSpent);
    setLocation('/quiz-screen');
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h1 className="text-2xl font-bold font-heading">Learning: Bubble Sort</h1>
              <p className="text-sm text-muted-foreground">
                {mode === 'visual' ? 'Visual Agent' : 'Explainer Agent'}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span data-testid="text-time-spent">{formatTime(timeSpent)}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8 space-y-8">
        <Card>
          <CardHeader>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <CardTitle className="font-heading">Learning Progress</CardTitle>
                <span className="text-sm font-medium">Step 1 of 3</span>
              </div>
              <Progress value={33} />
            </div>
          </CardHeader>
        </Card>

        {mode === "visual" ? (
          <VisualCanvas />
        ) : (
          <ExplainerContent />
        )}

        <Card className="bg-accent/50 border-accent">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold mb-1">Ready to test your knowledge?</h3>
                <p className="text-sm text-muted-foreground">
                  Complete a quick quiz and get personalized flashcards
                </p>
              </div>
              <Button
                size="lg"
                onClick={handleContinue}
                data-testid="button-take-quiz"
              >
                Take Quiz <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
