import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlayCircle, FileText, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";

export default function ModeSelection() {
  const [, setLocation] = useLocation();
  const [selectedMode, setSelectedMode] = useState<"visual" | "explainer" | null>(null);

  const handleContinue = () => {
    if (selectedMode) {
      console.log('Mode selected:', selectedMode);
      setLocation('/learning');
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-4xl space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold font-heading">Choose Your Learning Style</h1>
          <p className="text-xl text-muted-foreground">How would you like to learn Bubble Sort?</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card 
            className={`hover-elevate cursor-pointer active-elevate-2 min-h-64 transition-all ${
              selectedMode === 'visual' ? 'ring-2 ring-primary' : ''
            }`}
            onClick={() => setSelectedMode('visual')}
            data-testid="card-mode-visual"
          >
            <CardHeader className="space-y-4 items-center text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                <PlayCircle className="h-10 w-10 text-primary" />
              </div>
              <CardTitle className="text-2xl font-heading">Visual Agent</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <CardDescription className="text-base leading-relaxed">
                Watch interactive animations and step-by-step visualizations that bring algorithms to life
              </CardDescription>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• See the algorithm in action</li>
                <li>• Pause and replay anytime</li>
                <li>• Control the speed</li>
              </ul>
            </CardContent>
          </Card>

          <Card 
            className={`hover-elevate cursor-pointer active-elevate-2 min-h-64 transition-all ${
              selectedMode === 'explainer' ? 'ring-2 ring-primary' : ''
            }`}
            onClick={() => setSelectedMode('explainer')}
            data-testid="card-mode-explainer"
          >
            <CardHeader className="space-y-4 items-center text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                <FileText className="h-10 w-10 text-primary" />
              </div>
              <CardTitle className="text-2xl font-heading">Explainer Agent</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <CardDescription className="text-base leading-relaxed">
                Read structured explanations with intuition, steps, pseudocode, and complexity analysis
              </CardDescription>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• Detailed step-by-step breakdown</li>
                <li>• Code examples and pseudocode</li>
                <li>• Time & space complexity</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="flex gap-4">
          <Button
            variant="outline"
            onClick={() => setLocation('/topic-input')}
            data-testid="button-back"
          >
            ← Back
          </Button>
          <Button
            className="flex-1"
            size="lg"
            onClick={handleContinue}
            disabled={!selectedMode}
            data-testid="button-continue"
          >
            Start Learning <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
