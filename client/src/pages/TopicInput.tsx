import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowRight, Sparkles, Loader2, LayoutDashboard, History, Upload, FileText } from "lucide-react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useSession } from "@/lib/session-context";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/ThemeToggle";
import type { LearningSession, Collection, Lesson } from "@shared/schema";

export default function TopicInput() {
  const [, setLocation] = useLocation();
  const [topic, setTopic] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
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

  const createCollectionMutation = useMutation({
    mutationFn: async ({ mode, file, topicTitle }: { mode: 'pdf' | 'topic', file?: File, topicTitle?: string }) => {
      const formData = new FormData();
      formData.append('userId', userId);
      formData.append('mode', mode);
      
      if (mode === 'pdf' && file) {
        formData.append('lessonPdf', file);
      } else if (mode === 'topic' && topicTitle) {
        formData.append('topicTitle', topicTitle);
      }

      const response = await fetch('/api/collections', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create collection');
      }

      return await response.json() as { collection: Collection, lessons: Lesson[] };
    },
    onSuccess: ({ collection }) => {
      toast({
        title: "Success!",
        description: `Created ${collection.totalLessons} lessons from your content`,
      });
      setTimeout(() => {
        setLocation(`/collections/${collection.id}`);
      }, 100);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create lesson plan",
        variant: "destructive"
      });
      console.error('Failed to create collection:', error);
    }
  });

  const handleTopicSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim()) {
      createCollectionMutation.mutate({ mode: 'topic', topicTitle: topic.trim() });
    }
  };

  const handleFileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFile) {
      createCollectionMutation.mutate({ mode: 'pdf', file: selectedFile });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        toast({
          title: "Invalid file",
          description: "Please upload a PDF file",
          variant: "destructive"
        });
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Maximum file size is 10MB",
          variant: "destructive"
        });
        return;
      }
      setSelectedFile(file);
    }
  };

  const handlePopularTopicClick = (popularTopic: string) => {
    setTopic(popularTopic);
    createCollectionMutation.mutate({ mode: 'topic', topicTitle: popularTopic });
  };

  const popularTopics = [
    "Bubble Sort",
    "Binary Search",
    "Linked Lists",
    "Hash Tables",
    "Dynamic Programming"
  ];

  const isLoading = startSessionMutation.isPending || createCollectionMutation.isPending;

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
            <CardTitle className="font-heading">Choose Your Learning Method</CardTitle>
            <CardDescription>
              Start with a topic or upload a PDF to generate lessons
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="topic" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="topic" data-testid="tab-topic">
                  <FileText className="mr-2 h-4 w-4" />
                  Topic
                </TabsTrigger>
                <TabsTrigger value="pdf" data-testid="tab-pdf">
                  <Upload className="mr-2 h-4 w-4" />
                  Upload PDF
                </TabsTrigger>
              </TabsList>

              <TabsContent value="topic">
                <form onSubmit={handleTopicSubmit} className="space-y-6">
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
                    disabled={!topic.trim() || isLoading}
                    data-testid="button-continue-topic"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Creating Lessons...
                      </>
                    ) : (
                      <>
                        Start Learning <ArrowRight className="ml-2 h-5 w-5" />
                      </>
                    )}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="pdf">
                <form onSubmit={handleFileSubmit} className="space-y-6">
                  <div className="space-y-4">
                    <div className="border-2 border-dashed rounded-lg p-6 sm:p-8 text-center hover-elevate">
                      <Input
                        type="file"
                        accept=".pdf"
                        onChange={handleFileChange}
                        className="hidden"
                        id="pdf-upload"
                        data-testid="input-pdf"
                      />
                      <label htmlFor="pdf-upload" className="cursor-pointer block">
                        <Upload className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-muted-foreground mb-4" />
                        <p className="text-base sm:text-lg font-medium mb-2">
                          {selectedFile ? selectedFile.name : 'Click to upload PDF'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Maximum file size: 10MB
                        </p>
                      </label>
                    </div>

                    {selectedFile && (
                      <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <div className="flex items-center space-x-2">
                          <FileText className="h-5 w-5 text-primary" />
                          <span className="text-sm font-medium truncate max-w-xs">
                            {selectedFile.name}
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedFile(null)}
                          data-testid="button-remove-file"
                        >
                          Remove
                        </Button>
                      </div>
                    )}
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={!selectedFile || isLoading}
                    data-testid="button-continue-pdf"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Analyzing PDF...
                      </>
                    ) : (
                      <>
                        Generate Lessons <ArrowRight className="ml-2 h-5 w-5" />
                      </>
                    )}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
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
                disabled={isLoading}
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
