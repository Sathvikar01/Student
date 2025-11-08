import AppHeader from "@/components/AppHeader";
import LearningModeSelector from "@/components/LearningModeSelector";
import VisualCanvas from "@/components/VisualCanvas";
import ExplainerContent from "@/components/ExplainerContent";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

export default function Learn() {
  const [, setLocation] = useLocation();
  const [mode, setMode] = useState<"visual" | "explainer" | null>(null);

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      
      <main className="container mx-auto px-6 py-8 space-y-8">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold font-heading">Bubble Sort</h1>
          <p className="text-xl text-muted-foreground">Learn how to sort arrays by repeatedly swapping adjacent elements</p>
        </div>

        {!mode && (
          <LearningModeSelector onSelectMode={setMode} />
        )}

        {mode === "visual" && (
          <div className="space-y-6">
            <VisualCanvas />
            <div className="flex justify-end">
              <Button 
                size="lg"
                onClick={() => setLocation('/quiz')}
                data-testid="button-take-quiz"
              >
                Take Quiz <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>
        )}

        {mode === "explainer" && (
          <div className="space-y-6">
            <ExplainerContent />
            <div className="flex justify-end">
              <Button 
                size="lg"
                onClick={() => setLocation('/quiz')}
                data-testid="button-take-quiz"
              >
                Take Quiz <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
