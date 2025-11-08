import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";

interface FlashCardProps {
  question: string;
  answer: string;
}

export default function FlashCard({ question, answer }: FlashCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div 
      className="perspective-1000 cursor-pointer max-w-lg mx-auto aspect-video"
      onClick={() => {
        setIsFlipped(!isFlipped);
        console.log('Card flipped:', !isFlipped);
      }}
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
              <p className="text-xl font-heading leading-relaxed">{question}</p>
              <p className="text-sm text-muted-foreground">Click to reveal answer</p>
            </div>
          </CardContent>
        </Card>

        <Card className="absolute w-full h-full backface-hidden [transform:rotateY(180deg)] bg-primary text-primary-foreground border-primary">
          <CardContent className="flex items-center justify-center h-full p-8 text-center">
            <div className="space-y-4">
              <p className="text-sm font-medium uppercase tracking-wide opacity-90">Answer</p>
              <p className="text-xl font-heading leading-relaxed">{answer}</p>
              <p className="text-sm opacity-75">Click to flip back</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
