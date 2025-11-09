import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

interface CardDeckOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  currentIndex: number;
  totalCards: number;
  onNext?: () => void;
  onPrevious?: () => void;
  onReset?: () => void;
  title?: string;
  showControls?: boolean;
}

export function CardDeckOverlay({
  isOpen,
  onClose,
  children,
  currentIndex,
  totalCards,
  onNext,
  onPrevious,
  onReset,
  title = "Cards",
  showControls = true
}: CardDeckOverlayProps) {
  const progress = ((currentIndex + 1) / totalCards) * 100;
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === totalCards - 1;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            data-testid="card-overlay-backdrop"
          />

          {/* Card Container */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 pointer-events-none">
            <motion.div
              className="w-full max-w-2xl pointer-events-auto"
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
            >
              {/* Header */}
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-semibold font-heading text-foreground">
                    {title}
                  </h2>
                  <Badge variant="outline" className="text-sm">
                    {currentIndex + 1} / {totalCards}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  {onReset && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={onReset}
                      data-testid="button-reset-cards"
                    >
                      <RotateCcw className="h-5 w-5" />
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onClose}
                    data-testid="button-close-overlay"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-6">
                <Progress value={progress} className="h-2" />
                <p className="text-xs text-muted-foreground mt-2 text-center">
                  {isLast ? "Last card! 🎉" : `${totalCards - currentIndex - 1} card${totalCards - currentIndex - 1 !== 1 ? 's' : ''} remaining`}
                </p>
              </div>

              {/* Card Display Area - Playing Card Aspect Ratio (3.5:2.5 = 1.4:1) */}
              <div className="relative mb-6">
                <div className="relative w-full" style={{ paddingBottom: "71.43%" }}>
                  <div className="absolute inset-0">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentIndex}
                        className="absolute inset-0"
                        initial={{ x: 300, opacity: 0, rotateY: -30 }}
                        animate={{ x: 0, opacity: 1, rotateY: 0 }}
                        exit={{ x: -300, opacity: 0, rotateY: 30 }}
                        transition={{ type: "spring", damping: 20, stiffness: 100 }}
                      >
                        {children}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Controls */}
              {showControls && (
                <div className="flex items-center justify-between gap-4">
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={onPrevious}
                    disabled={isFirst}
                    data-testid="button-previous-card"
                    className="flex-1"
                  >
                    <ChevronLeft className="mr-2 h-5 w-5" />
                    Previous
                  </Button>
                  <Button
                    size="lg"
                    onClick={onNext}
                    disabled={isLast}
                    data-testid="button-next-card"
                    className="flex-1"
                  >
                    Next
                    <ChevronRight className="ml-2 h-5 w-5" />
                  </Button>
                </div>
              )}

              {/* Hint Text */}
              <p className="text-center text-sm text-muted-foreground mt-4">
                💡 Tap the card to flip it
              </p>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
