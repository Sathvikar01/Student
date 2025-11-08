import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlayCircle, FileText } from "lucide-react";
import { useState } from "react";

interface LearningModeSelectorProps {
  onSelectMode?: (mode: "visual" | "explainer") => void;
}

export default function LearningModeSelector({ onSelectMode }: LearningModeSelectorProps) {
  const [selectedMode, setSelectedMode] = useState<"visual" | "explainer" | null>(null);

  const handleSelect = (mode: "visual" | "explainer") => {
    setSelectedMode(mode);
    onSelectMode?.(mode);
    console.log(`${mode} mode selected`);
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold font-heading">Choose Your Learning Style</h2>
        <p className="text-muted-foreground text-lg">How would you like to learn this topic?</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card 
          className={`hover-elevate cursor-pointer active-elevate-2 min-h-48 transition-all ${
            selectedMode === 'visual' ? 'ring-2 ring-primary' : ''
          }`}
          onClick={() => handleSelect('visual')}
          data-testid="card-mode-visual"
        >
          <CardHeader className="space-y-4 items-center text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <PlayCircle className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl font-heading">Visual Agent</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <CardDescription className="text-base">
              Watch interactive animations and step-by-step visualizations that bring algorithms to life
            </CardDescription>
          </CardContent>
        </Card>

        <Card 
          className={`hover-elevate cursor-pointer active-elevate-2 min-h-48 transition-all ${
            selectedMode === 'explainer' ? 'ring-2 ring-primary' : ''
          }`}
          onClick={() => handleSelect('explainer')}
          data-testid="card-mode-explainer"
        >
          <CardHeader className="space-y-4 items-center text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <FileText className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl font-heading">Explainer Agent</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <CardDescription className="text-base">
              Read structured explanations with intuition, steps, pseudocode, and complexity analysis
            </CardDescription>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
