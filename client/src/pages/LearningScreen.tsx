import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { TextShimmer } from "@/components/ui/text-shimmer";
import { ArrowRight, Clock, Send, Loader2, Code2, MessageCircle, Sparkles, X } from "lucide-react";
import { useLocation } from "wouter";
import { useSession } from "@/lib/session-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/ThemeToggle";
import { motion } from "framer-motion";
import type { GeneratedVisualization, ChatMessage } from "@shared/schema";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function LearningScreen() {
  const [, setLocation] = useLocation();
  const { sessionId, topicTitle, learningMode } = useSession();
  const [timeSpent, setTimeSpent] = useState(0);
  const [userMessage, setUserMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [showVisualization, setShowVisualization] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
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

  const { data: sessionData, isLoading: isLoadingSession } = useQuery({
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
      console.log('[LearningScreen] Loading chat history from server:', sessionData.chatHistory.length, 'messages');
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
      inputRef.current?.focus();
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
    if (!isLoadingSession && sessionData && sessionId && topicTitle && !chatMutation.isPending) {
      const storageKey = `initialMessage_${sessionId}`;
      const hasChecked = sessionStorage.getItem(storageKey);
      
      if (!hasChecked) {
        sessionStorage.setItem(storageKey, 'true');
        
        const serverChatHistory = sessionData.chatHistory as ChatMessage[] | undefined;
        const hasExistingChat = serverChatHistory && serverChatHistory.length > 0;
        
        if (!hasExistingChat) {
          const initialMessage = `Please teach me about "${topicTitle}". Structure your explanation as follows:

1. **Analogy**: Start with a simple analogy to help me understand
2. **Explanation**: Explain what it is clearly and concisely
3. **Real-Life Example**: Provide a practical, real-world example
4. **Fun Fact**: Share an interesting or surprising fact related to this topic
5. **TL;DR**: Summarize the key points in 2-3 sentences

Make it engaging and easy to understand!`;
          
          setTimeout(() => {
            chatMutation.mutate(initialMessage);
          }, 500);
        }
      }
    }
  }, [isLoadingSession, sessionData, sessionId, topicTitle]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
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
    <div className="h-screen bg-gradient-to-br from-background via-primary/5 to-accent/5 flex flex-col overflow-hidden relative">
      {/* Animated background elements */}
      <motion.div
        className="absolute top-0 right-0 w-96 h-96 bg-success/10 rounded-full blur-3xl pointer-events-none"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      <motion.div
        className="absolute bottom-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none"
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.5, 0.3, 0.5],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur z-10 flex-shrink-0">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h1 className="text-base sm:text-lg font-semibold truncate">{topicTitle}</h1>
            </div>
            <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
              <div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm text-muted-foreground">
                <Clock className="h-3 w-3 sm:h-4 sm:w-4" />
                <span data-testid="text-time-spent">{formatTime(timeSpent)}</span>
              </div>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Chat Messages Area */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
          {chatHistory.length === 0 && !chatMutation.isPending && (
            <div className="text-center py-12 space-y-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                <MessageCircle className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-2xl font-bold">Start Learning {topicTitle}</h2>
              <p className="text-muted-foreground max-w-md mx-auto">
                Ask anything, request examples, or dive deep into concepts. Your AI tutor is ready to help!
              </p>
            </div>
          )}

          <div className="space-y-6" data-testid="chat-messages">
            {chatHistory
              .filter((msg) => {
                if (msg.role === 'user' && msg.content.includes('Please teach me about') && msg.content.includes('Structure your explanation')) {
                  console.log('[LearningScreen] Hiding initial system prompt');
                  return false;
                }
                return true;
              })
              .map((msg, idx) => (
                <div key={idx} data-testid={`message-${msg.role}-${idx}`}>
                  {msg.role === 'user' ? (
                    // User message (right-aligned, compact)
                    <div className="flex justify-end">
                      <div className="bg-primary text-primary-foreground rounded-2xl px-4 py-2.5 max-w-[85%] sm:max-w-[75%]">
                        <p className="text-sm sm:text-base whitespace-pre-wrap break-words">
                          {msg.content}
                        </p>
                      </div>
                    </div>
                  ) : (
                    // AI message (left-aligned, full width)
                    <div className="flex gap-3 sm:gap-4">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <Sparkles className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="prose prose-sm sm:prose-base dark:prose-invert max-w-none prose-p:my-3 prose-headings:my-3 prose-ul:my-2 prose-ol:my-2 prose-li:my-1 prose-pre:my-3">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {msg.content}
                          </ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}

            {chatMutation.isPending && (
              <div className="flex gap-3 sm:gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-primary" />
                </div>
                <div className="flex items-center gap-2 bg-muted rounded-2xl px-4 py-3">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <TextShimmer className="text-sm">Thinking...</TextShimmer>
                </div>
              </div>
            )}

            {/* Visualization as a floating message */}
            {showVisualization && (
              <div className="flex gap-3 sm:gap-4" data-testid="visualization-message">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Code2 className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <Card className="border-2 border-primary/20 shadow-lg">
                    <CardContent className="p-0">
                      {isLoadingViz ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4" data-testid="loader-generating">
                          <Loader2 className="h-12 w-12 animate-spin text-primary" />
                          <TextShimmer as="p" className="text-lg font-medium">
                            Generating Interactive Visualization...
                          </TextShimmer>
                          <p className="text-sm text-muted-foreground">Using AI to create custom code</p>
                        </div>
                      ) : visualization ? (
                        <div className="relative">
                          <div className="bg-muted/50 px-4 py-3 border-b flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Code2 className="h-4 w-4" />
                              <p className="text-sm font-medium">Interactive Visualization</p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => setShowVisualization(false)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                          {visualization.instructions && (
                            <div className="bg-muted/30 px-4 py-2 text-xs sm:text-sm text-muted-foreground border-b">
                              {visualization.instructions}
                            </div>
                          )}
                          <div className="overflow-hidden" data-testid="visualization-container">
                            <iframe
                              srcDoc={visualization.code}
                              sandbox="allow-scripts"
                              className="w-full h-[500px] sm:h-[600px]"
                              title="Interactive Visualization"
                              data-testid="visualization-iframe"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-12 text-muted-foreground">
                          Unable to load visualization
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>
        </div>
      </main>

      {/* Bottom Input Area - Fixed */}
      <div className="border-t bg-background/95 backdrop-blur flex-shrink-0">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 space-y-3">
          {/* Quick Action Buttons */}
          <div className="flex flex-wrap gap-2">
            {!showVisualization && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleViewVisualization}
                data-testid="button-view-visualization"
                className="text-xs sm:text-sm"
              >
                <Code2 className="mr-1.5 h-3.5 w-3.5" />
                Generate Visualization
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocation('/flashcards')}
              data-testid="button-quick-flashcards"
              className="text-xs sm:text-sm"
            >
              View Flashcards
            </Button>
            <Button
              size="sm"
              onClick={() => setLocation('/quiz-screen')}
              data-testid="button-quick-quiz"
              className="text-xs sm:text-sm bg-primary hover:bg-primary/90"
            >
              Take Quiz
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </div>

          {/* Message Input */}
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <Input
              ref={inputRef}
              value={userMessage}
              onChange={(e) => setUserMessage(e.target.value)}
              placeholder="Ask a question or request an example..."
              disabled={chatMutation.isPending}
              data-testid="input-chat-message"
              className="text-sm sm:text-base h-12 rounded-full px-5"
            />
            <Button
              type="submit"
              size="icon"
              disabled={!userMessage.trim() || chatMutation.isPending}
              data-testid="button-send-message"
              className="h-12 w-12 rounded-full flex-shrink-0"
            >
              {chatMutation.isPending ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
