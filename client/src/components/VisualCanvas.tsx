import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Play, Pause, RotateCcw, SkipForward } from "lucide-react";
import { useState } from "react";

export default function VisualCanvas() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState([50]);
  const [step, setStep] = useState(0);
  
  const array = [64, 34, 25, 12, 22, 11, 90];
  const maxSteps = 10;

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
    console.log(isPlaying ? 'Paused' : 'Playing');
  };

  const handleReset = () => {
    setStep(0);
    setIsPlaying(false);
    console.log('Reset animation');
  };

  const handleStepForward = () => {
    if (step < maxSteps) {
      setStep(step + 1);
      console.log('Step forward:', step + 1);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading">Bubble Sort Visualization</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="min-h-96 bg-muted/30 rounded-lg border-2 border-border flex items-end justify-center gap-2 p-8">
          {array.map((value, index) => (
            <div
              key={index}
              className="flex flex-col items-center gap-2 transition-all duration-300"
              data-testid={`bar-${index}`}
            >
              <span className="text-sm font-medium">{value}</span>
              <div
                className="w-12 bg-primary rounded-t-md transition-all duration-300"
                style={{ height: `${(value / 90) * 200}px` }}
              />
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Step {step} of {maxSteps}</span>
            <span className="text-sm text-muted-foreground">Comparing elements...</span>
          </div>

          <div className="flex items-center gap-4">
            <Button
              size="icon"
              variant="outline"
              onClick={handlePlayPause}
              data-testid="button-play-pause"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <Button
              size="icon"
              variant="outline"
              onClick={handleStepForward}
              disabled={step >= maxSteps}
              data-testid="button-step-forward"
            >
              <SkipForward className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="outline"
              onClick={handleReset}
              data-testid="button-reset"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>

            <div className="flex-1 flex items-center gap-4">
              <span className="text-sm font-medium whitespace-nowrap">Speed:</span>
              <Slider
                value={speed}
                onValueChange={setSpeed}
                max={100}
                step={1}
                className="flex-1"
                data-testid="slider-speed"
              />
              <span className="text-sm text-muted-foreground w-8">{speed}%</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
