import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowRight, Clock, Send, Loader2, Code2, MessageCircle } from "lucide-react";
import { useLocation } from "wouter";
import { useSession } from "@/lib/session-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { GeneratedVisualization, ChatMessage } from "@shared/schema";

export default function LearningScreen() {
  const [, setLocation] = useLocation();
  const { sessionId, topicTitle, learningMode } = useSession();
  const [timeSpent, setTimeSpent] = useState(0);
  const [userMessage, setUserMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [showVisualization, setShowVisualization] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!sessionId || !topicTitle) {
      setLocation('/');
      return;
    }

    const timer = setInterval(() => {
      setTimeSpent((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [sessionId, topicTitle, setLocation]);

  const { data: sessionData } = useQuery({
    queryKey: ['/api/sessions', sessionId],
    queryFn: async () => {
      const response = await fetch(`/api/sessions/${sessionId}`, { credentials: "include" });
      if (!response.ok) throw new Error('Failed to fetch session');
      return await response.json();
    },
    enabled: !!sessionId,
    retry: 1
  });

  useEffect(() => {
    if (sessionData?.chatHistory && Array.isArray(sessionData.chatHistory)) {
      setChatHistory(sessionData.chatHistory as ChatMessage[]);
    }
  }, [sessionData]);

  const { data: visualization, isLoading: isLoadingViz, error: vizError, refetch: fetchVisualization } = useQuery<GeneratedVisualization>({
    queryKey: ['/api/sessions', sessionId, 'generate-visualization'],
    queryFn: async () => {
      const response = await apiRequest('POST', `/api/sessions/${sessionId}/generate-visualization`, undefined);
      return await response.json() as GeneratedVisualization;
    },
    enabled: false,
    retry: 1
  });

  const handleViewVisualization = () => {
    setShowVisualization(true);
    if (!visualization) {
      fetchVisualization();
    }
  };

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest('POST', `/api/sessions/${sessionId}/chat`, { message });
      return await response.json() as { message: ChatMessage; history: ChatMessage[] };
    },
    onSuccess: (data) => {
      setChatHistory(data.history);
      setUserMessage("");
    },
    onError: (error: any) => {
      toast({
        title: "Chat Error",
        description: error.message || "Failed to send message. Please try again.",
        variant: "destructive"
      });
    }
  });

  useEffect(() => {
    if (vizError) {
      toast({
        title: "Visualization Error",
        description: "Failed to generate visualization. Please refresh the page.",
        variant: "destructive"
      });
    }
  }, [vizError, toast]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  useEffect(() => {
    if (chatHistory.length === 0 && topicTitle && !chatMutation.isPending) {
      const initialMessage = `Please teach me about "${topicTitle}". Structure your explanation as follows:

1. **Analogy**: Start with a simple analogy to help me understand
2. **Explanation**: Explain what it is clearly and concisely
3. **Real-Life Example**: Provide a practical, real-world example
4. **TL;DR**: Summarize the key points in 2-3 sentences

Make it engaging and easy to understand!`;
      
      setTimeout(() => {
        chatMutation.mutate(initialMessage);
      }, 500);
    }
  }, [chatHistory.length, topicTitle]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleContinue = () => {
    console.log('Learning completed, time spent:', timeSpent);
    setLocation('/quiz-screen');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userMessage.trim() || chatMutation.isPending) return;
    chatMutation.mutate(userMessage);
  };

  if (!sessionId) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h1 className="text-2xl font-bold font-heading">Learning: {topicTitle}</h1>
              <p className="text-sm text-muted-foreground">
                Interactive AI Learning
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span data-testid="text-time-spent">{formatTime(timeSpent)}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8 space-y-8">
        <Card>
          <CardHeader>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <CardTitle className="font-heading">Learning Progress</CardTitle>
                <span className="text-sm font-medium">Interactive Learning</span>
              </div>
              <Progress value={50} />
            </div>
          </CardHeader>
        </Card>

        <Card className="h-[600px] flex flex-col">
          <CardHeader>
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              <CardTitle>Ask Questions About {topicTitle}</CardTitle>
            </div>
            <p className="text-sm text-muted-foreground">
              Chat with AI to learn concepts, ask for examples, or clarify doubts
            </p>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden">
            <ScrollArea className="flex-1 pr-4">
              <div className="space-y-4" data-testid="chat-messages">
                {chatHistory.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p className="font-medium">Start a conversation!</p>
                    <p className="text-sm mt-1">Ask anything about {topicTitle}</p>
                  </div>
                )}
                {chatHistory.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    data-testid={`message-${msg.role}-${idx}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg px-4 py-2 ${
                        msg.role === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                ))}
                {chatMutation.isPending && (
                  <div className="flex justify-start">
                    <div className="bg-muted rounded-lg px-4 py-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            </ScrollArea>
            <div className="space-y-3">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => setLocation('/flashcards')}
                  data-testid="button-quick-flashcards"
                >
                  View Flashcards
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => setLocation('/quiz-screen')}
                  data-testid="button-quick-quiz"
                >
                  Take Quiz
                </Button>
              </div>
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <Input
                  value={userMessage}
                  onChange={(e) => setUserMessage(e.target.value)}
                  placeholder="Ask a follow-up question..."
                  disabled={chatMutation.isPending}
                  data-testid="input-chat-message"
                />
                <Button
                  type="submit"
                  disabled={!userMessage.trim() || chatMutation.isPending}
                  data-testid="button-send-message"
                >
                  {chatMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>

        {!showVisualization && (
          <Card className="border-dashed">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold mb-1 flex items-center gap-2">
                    <Code2 className="h-5 w-5" />
                    Want to see it visually?
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Generate an interactive visualization to see {topicTitle} in action
                  </p>
                </div>
                <Button
                  onClick={handleViewVisualization}
                  data-testid="button-view-visualization"
                  variant="outline"
                >
                  View Visualization
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {showVisualization && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Code2 className="h-5 w-5" />
                <CardTitle>Interactive Visualization</CardTitle>
              </div>
              {visualization?.instructions && (
                <p className="text-sm text-muted-foreground mt-2">
                  {visualization.instructions}
                </p>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoadingViz ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4" data-testid="loader-generating">
                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
                  <p className="text-lg font-medium">Generating Interactive Visualization...</p>
                  <p className="text-sm text-muted-foreground">Using Gemini 2.5 Pro to create custom code</p>
                </div>
              ) : visualization ? (
                <>
                  <div className="border rounded-lg overflow-hidden" data-testid="visualization-container">
                    <iframe
                      srcDoc={visualization.code}
                      sandbox="allow-scripts"
                      className="w-full h-[600px]"
                      title="Algorithm Visualization"
                      data-testid="visualization-iframe"
                    />
                  </div>
                  <div className="flex gap-3 pt-4 border-t">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => setLocation('/flashcards')}
                      data-testid="button-viz-flashcards"
                    >
                      View Flashcards
                    </Button>
                    <Button
                      className="flex-1"
                      onClick={() => setLocation('/quiz-screen')}
                      data-testid="button-viz-quiz"
                    >
                      Take Quiz
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  Unable to load visualization
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <Card className="bg-accent/50 border-accent">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold mb-1">Ready to test your knowledge?</h3>
                <p className="text-sm text-muted-foreground">
                  Complete a quick quiz and get personalized flashcards
                </p>
              </div>
              <Button
                size="lg"
                onClick={handleContinue}
                data-testid="button-take-quiz"
              >
                Take Quiz <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
