import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, TrendingUp } from "lucide-react";

interface TopicCardProps {
  title: string;
  description: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  duration: string;
  progress?: number;
  onClick?: () => void;
}

export default function TopicCard({ title, description, difficulty, duration, progress, onClick }: TopicCardProps) {
  const difficultyColors = {
    Beginner: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20",
    Intermediate: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20",
    Advanced: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20"
  };

  return (
    <Card 
      className="hover-elevate cursor-pointer active-elevate-2" 
      onClick={onClick}
      data-testid={`card-topic-${title.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <CardHeader className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <Badge className={difficultyColors[difficulty]} data-testid="badge-difficulty">
            {difficulty}
          </Badge>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>{duration}</span>
          </div>
        </div>
        <CardTitle className="text-xl font-heading">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <CardDescription className="text-base leading-relaxed">{description}</CardDescription>
        {progress !== undefined && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-1">
                <TrendingUp className="h-4 w-4" />
                Progress
              </span>
              <span className="font-medium" data-testid="text-progress">{progress}%</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-300" 
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
