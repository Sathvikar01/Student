import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TextShimmer } from "@/components/ui/text-shimmer";
import { ArrowRight, Clock, Send, Loader2, Code2, MessageCircle, Upload, FileText, CheckCircle2 } from "lucide-react";
import { useLocation } from "wouter";
import { useSession } from "@/lib/session-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/ThemeToggle";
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
  const [uploadedFile, setUploadedFile] = useState<{ fileName: string; pageCount?: number; textLength?: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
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
    
    if (sessionData?.uploadedDocument) {
      const doc = sessionData.uploadedDocument as any;
      setUploadedFile({
        fileName: doc.fileName,
        pageCount: doc.pageCount,
        textLength: doc.extractedText?.length
      });
      console.log('[LearningScreen] Loaded uploaded document:', doc.fileName);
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

  const uploadPdfMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('pdf', file);
      
      const response = await fetch(`/api/sessions/${sessionId}/upload-pdf`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to upload PDF');
      }
      
      return await response.json();
    },
    onSuccess: (data) => {
      setUploadedFile({
        fileName: data.fileName,
        pageCount: data.pageCount,
        textLength: data.textLength
      });
      toast({
        title: "PDF Uploaded!",
        description: `${data.fileName} (${data.pageCount} pages) is ready. Ask questions about it!`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Upload Error",
        description: error.message || "Failed to upload PDF. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (file.type !== 'application/pdf') {
      toast({
        title: "Invalid File",
        description: "Please upload a PDF file.",
        variant: "destructive"
      });
      return;
    }
    
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Please upload a PDF smaller than 10MB.",
        variant: "destructive"
      });
      return;
    }
    
    uploadPdfMutation.mutate(file);
  };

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
    // Only send initial message if:
    // 1. Session data has loaded
    // 2. We haven't checked yet (check sessionStorage to persist across component mounts)
    // 3. Server's chat history is truly empty
    if (!isLoadingSession && sessionData && sessionId && topicTitle && !chatMutation.isPending) {
      // Use sessionStorage to track if we've already checked this session
      const storageKey = `initialMessage_${sessionId}`;
      const hasChecked = sessionStorage.getItem(storageKey);
      
      if (!hasChecked) {
        // Mark that we've checked to prevent future checks (persists across navigation)
        sessionStorage.setItem(storageKey, 'true');
        
        // Check if the server already has chat history
        const serverChatHistory = sessionData.chatHistory as ChatMessage[] | undefined;
        const hasExistingChat = serverChatHistory && serverChatHistory.length > 0;
        
        // Only send the initial message if there's no existing chat on the server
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
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      <header className="border-b bg-background/95 backdrop-blur z-10 flex-shrink-0">
        <div className="container mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h1 className="text-lg sm:text-2xl font-bold font-heading truncate">Learning: {topicTitle}</h1>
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

      <main className="flex-1 overflow-y-auto">
        <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-8 space-y-6 sm:space-y-8">
        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <FileText className="h-5 w-5" />
                  <h3 className="font-semibold">Study from a PDF</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Upload your textbook, notes, or study materials and ask the AI questions about them
                </p>
              </div>
              {!uploadedFile && (
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                    data-testid="input-pdf-upload"
                  />
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadPdfMutation.isPending}
                    data-testid="button-upload-pdf"
                    variant="outline"
                  >
                    {uploadPdfMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 mr-2" />
                        Upload PDF
                      </>
                    )}
                  </Button>
                </div>
              )}
              {uploadedFile && (
                <div className="flex items-center gap-2 text-sm bg-muted px-3 py-2 rounded-lg">
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                  <div>
                    <p className="font-medium" data-testid="text-uploaded-filename">{uploadedFile.fileName}</p>
                    <p className="text-xs text-muted-foreground">
                      {uploadedFile.pageCount} pages • Ready for questions
                    </p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
        <Card className="h-[500px] sm:h-[600px] flex flex-col">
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
                {chatHistory
                  .filter((msg) => {
                    // Hide the initial system prompt (only show the AI's response)
                    if (msg.role === 'user' && msg.content.includes('Please teach me about') && msg.content.includes('Structure your explanation')) {
                      console.log('[LearningScreen] Hiding initial system prompt');
                      return false;
                    }
                    return true;
                  })
                  .map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      data-testid={`message-${msg.role}-${idx}`}
                    >
                      <div
                        className={`max-w-[85%] sm:max-w-[80%] rounded-lg px-3 py-2 sm:px-4 bg-muted`}
                      >
                        <div className="text-xs sm:text-sm prose prose-sm dark:prose-invert max-w-none prose-p:my-2 prose-headings:my-2 prose-ul:my-2 prose-ol:my-2 prose-li:my-1">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {msg.content}
                          </ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  ))}
                {chatMutation.isPending && (
                  <div className="flex justify-start">
                    <div className="bg-muted rounded-lg px-4 py-3 flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <TextShimmer className="text-sm">AI is thinking...</TextShimmer>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            </ScrollArea>
            <div className="space-y-2 sm:space-y-3">
              <div className="flex flex-col sm:flex-row gap-2">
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
                  placeholder="Ask a question..."
                  disabled={chatMutation.isPending}
                  data-testid="input-chat-message"
                  className="text-sm sm:text-base"
                />
                <Button
                  type="submit"
                  size="icon"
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
                  <TextShimmer as="p" className="text-lg font-medium">
                    Generating Interactive Visualization...
                  </TextShimmer>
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
        </div>
      </main>
    </div>
  );
}
