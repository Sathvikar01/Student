import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Sparkles, Loader2, LayoutDashboard, History } from "lucide-react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useSession } from "@/lib/session-context";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/ThemeToggle";
import type { LearningSession } from "@shared/schema";

export default function TopicInput() {
  const [, setLocation] = useLocation();
  const [topic, setTopic] = useState("");
  const { setSessionData, userId } = useSession();
  const { toast } = useToast();

  const startSessionMutation = useMutation({
    mutationFn: async (topicTitle: string) => {
      const response = await apiRequest('POST', '/api/sessions/start', {
        userId,
        topicTitle,
        learningMode: 'explainer'
      });
      const session = await response.json() as LearningSession;
      return { session, topicTitle };
    },
    onSuccess: ({ session, topicTitle }) => {
      setSessionData({
        sessionId: session.id,
        topicTitle,
        learningMode: 'explainer'
      });
      setTimeout(() => {
        setLocation('/learning');
      }, 0);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to start learning session. Please try again.",
        variant: "destructive"
      });
      console.error('Failed to start session:', error);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim()) {
      startSessionMutation.mutate(topic.trim());
    }
  };

  const handlePopularTopicClick = (popularTopic: string) => {
    setTopic(popularTopic);
    startSessionMutation.mutate(popularTopic);
  };

  const popularTopics = [
    "Bubble Sort",
    "Binary Search",
    "Linked Lists",
    "Hash Tables",
    "Dynamic Programming"
  ];

  return (
    <div className="h-screen bg-background overflow-y-auto flex items-center justify-center p-4 sm:p-6">
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-2xl space-y-6 sm:space-y-8">
        <div className="text-center space-y-3 sm:space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-primary/10 mb-2 sm:mb-4">
            <Sparkles className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-heading px-4">What do you want to learn?</h1>
          <p className="text-lg sm:text-xl text-muted-foreground px-4">
            Enter any topic you'd like to explore
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading">Enter Your Topic</CardTitle>
            <CardDescription>
              Be specific or general - our AI will adapt to your level
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Input
                  type="text"
                  placeholder="e.g., Photosynthesis, World War II, Calculus..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="text-base sm:text-lg h-11 sm:h-12"
                  data-testid="input-topic"
                  autoFocus
                />
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={!topic.trim() || startSessionMutation.isPending}
                data-testid="button-continue"
              >
                {startSessionMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Starting...
                  </>
                ) : (
                  <>
                    Start Learning <ArrowRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground text-center">Popular topics:</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {popularTopics.map((popularTopic) => (
              <Button
                key={popularTopic}
                variant="outline"
                size="sm"
                onClick={() => handlePopularTopicClick(popularTopic)}
                disabled={startSessionMutation.isPending}
                data-testid={`button-topic-${popularTopic.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {popularTopic}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-4">
          <Button
            variant="outline"
            onClick={() => setLocation('/phase1-dashboard')}
            data-testid="button-view-dashboard"
            className="w-full sm:w-auto"
          >
            <LayoutDashboard className="mr-2 h-4 w-4" />
            View Dashboard
          </Button>
          <Button
            variant="outline"
            onClick={() => setLocation('/history')}
            data-testid="button-view-history"
            className="w-full sm:w-auto"
          >
            <History className="mr-2 h-4 w-4" />
            View History
          </Button>
        </div>
      </div>
    </div>
  );
}
