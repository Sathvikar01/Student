import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useState } from "react";

interface QuizQuestionProps {
  question: string;
  options: string[];
  currentQuestion: number;
  totalQuestions: number;
  onAnswer?: (answer: string) => void;
  onSkip?: () => void;
}

export default function QuizQuestion({ 
  question, 
  options, 
  currentQuestion, 
  totalQuestions,
  onAnswer,
  onSkip 
}: QuizQuestionProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");

  const handleSubmit = () => {
    if (selectedAnswer) {
      onAnswer?.(selectedAnswer);
      console.log('Answer submitted:', selectedAnswer);
    }
  };

  const progress = (currentQuestion / totalQuestions) * 100;

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="space-y-2">
        <div className="flex justify-between items-center text-sm">
          <span className="text-muted-foreground">Question {currentQuestion} of {totalQuestions}</span>
          <span className="font-medium">{Math.round(progress)}% Complete</span>
        </div>
        <Progress value={progress} data-testid="progress-quiz" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-heading leading-relaxed">{question}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <RadioGroup value={selectedAnswer} onValueChange={setSelectedAnswer}>
            <div className="space-y-3">
              {options.map((option, index) => (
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

          <div className="flex gap-4 pt-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onSkip}
              data-testid="button-skip"
            >
              Skip
            </Button>
            <Button
              className="flex-1"
              onClick={handleSubmit}
              disabled={!selectedAnswer}
              data-testid="button-submit"
            >
              Submit Answer
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
