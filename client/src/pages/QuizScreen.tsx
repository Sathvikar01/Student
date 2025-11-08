import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, Loader2 } from "lucide-react";
import { useLocation } from "wouter";

export default function QuizScreen() {
  const [, setLocation] = useLocation();
  const [isGenerating, setIsGenerating] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const [answers, setAnswers] = useState<string[]>([]);

  useState(() => {
    setTimeout(() => setIsGenerating(false), 2000);
  });

  const totalQuestions = 5;
  const progress = (currentQuestion / totalQuestions) * 100;

  const question = "What is the worst-case time complexity of Bubble Sort?";
  const options = ["O(n)", "O(n log n)", "O(n²)", "O(2ⁿ)"];

  const handleSubmit = () => {
    setAnswers([...answers, selectedAnswer]);
    if (currentQuestion < totalQuestions) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer("");
    } else {
      console.log('Quiz completed, answers:', [...answers, selectedAnswer]);
      setLocation('/results');
    }
  };

  if (isGenerating) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardContent className="p-12 text-center space-y-6">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <div className="space-y-2">
              <h3 className="text-xl font-semibold font-heading">Generating Your Quiz</h3>
              <p className="text-muted-foreground">
                AI is creating personalized questions based on what you just learned...
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold font-heading">Bubble Sort Quiz</h1>
            <p className="text-sm text-muted-foreground">Test your understanding</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-2xl mx-auto space-y-8">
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

              <Button
                className="w-full"
                size="lg"
                onClick={handleSubmit}
                disabled={!selectedAnswer}
                data-testid="button-submit"
              >
                {currentQuestion === totalQuestions ? 'Submit Quiz' : 'Next Question'}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
