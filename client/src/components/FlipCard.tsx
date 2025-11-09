import { motion } from "framer-motion";
import { useState } from "react";
import { Card } from "@/components/ui/card";

interface FlipCardProps {
  front: React.ReactNode;
  back: React.ReactNode;
  isFlipped?: boolean;
  onFlip?: (flipped: boolean) => void;
  className?: string;
  disabled?: boolean;
}

export function FlipCard({ 
  front, 
  back, 
  isFlipped: controlledFlipped, 
  onFlip, 
  className = "",
  disabled = false 
}: FlipCardProps) {
  const [internalFlipped, setInternalFlipped] = useState(false);
  
  const isFlipped = controlledFlipped !== undefined ? controlledFlipped : internalFlipped;
  
  const handleFlip = () => {
    if (disabled) return;
    
    const newFlipped = !isFlipped;
    if (controlledFlipped === undefined) {
      setInternalFlipped(newFlipped);
    }
    onFlip?.(newFlipped);
  };

  return (
    <div 
      className={`relative ${className}`}
      style={{ perspective: "1000px" }}
      onClick={handleFlip}
      data-testid="flip-card"
    >
      <motion.div
        className="relative w-full h-full cursor-pointer"
        style={{ transformStyle: "preserve-3d" }}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{
          duration: 0.6,
          type: "spring",
          stiffness: 100,
          damping: 15
        }}
      >
        {/* Front Face */}
        <Card
          className="absolute inset-0 flex items-center justify-center backface-hidden border-2 shadow-xl bg-gradient-to-br from-background to-muted/30"
          style={{ 
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden"
          }}
          data-testid="card-front"
        >
          <div className="w-full h-full p-6 flex items-center justify-center text-center">
            {front}
          </div>
        </Card>

        {/* Back Face */}
        <Card
          className="absolute inset-0 flex items-center justify-center backface-hidden border-2 shadow-xl bg-gradient-to-br from-primary/5 to-accent/5"
          style={{ 
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg)"
          }}
          data-testid="card-back"
        >
          <div className="w-full h-full p-6 flex items-center justify-center text-center">
            {back}
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
