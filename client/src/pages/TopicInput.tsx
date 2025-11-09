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
import { motion } from "framer-motion";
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
        title: "Oops!",
        description: "We couldn't start your session. Let's try that again?",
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
        title: "Your learning path is ready!",
        description: `We've created ${collection.totalLessons} lessons just for you`,
      });
      setTimeout(() => {
        setLocation(`/collections/${collection.id}`);
      }, 100);
    },
    onError: (error) => {
      toast({
        title: "Something went wrong",
        description: error instanceof Error ? error.message : "We couldn't create your lessons. Want to try again?",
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
          title: "Not quite right",
          description: "We need a PDF file for this to work",
          variant: "destructive"
        });
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "That's a big file!",
          description: "Let's keep it under 10MB, okay?",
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
    "Machine Learning Basics",
    "Data Structures",
    "Photosynthesis",
    "World War II",
    "Creative Writing"
  ];

  const isLoading = startSessionMutation.isPending || createCollectionMutation.isPending;

  return (
    <div className="h-screen bg-gradient-to-br from-background via-primary/5 to-accent/5 overflow-y-auto flex items-center justify-center p-4 sm:p-6 relative">
      {/* Animated background elements */}
      <motion.div
        className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none"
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
        className="absolute bottom-0 left-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none"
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

      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>
      <motion.div 
        className="w-full max-w-2xl space-y-6 sm:space-y-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-center space-y-3 sm:space-y-4">
          <motion.div 
            className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-primary/10 mb-2 sm:mb-4"
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <Sparkles className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
          </motion.div>
          <h1 className="text-3xl sm:text-5xl font-bold font-heading px-4">
            What are you curious about?
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground px-4 max-w-lg mx-auto">
            Tell us what you want to learn, and we'll create a personalized learning path just for you
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
        <Card className="border-2 hover-elevate">
          <CardHeader className="pb-4">
            <CardTitle className="font-heading text-xl">Let's get started</CardTitle>
            <CardDescription className="text-base">
              Choose a topic you're interested in, or upload your own PDF to learn from
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="topic" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="topic" data-testid="tab-topic" className="text-sm sm:text-base">
                  <FileText className="mr-2 h-4 w-4" />
                  Enter a topic
                </TabsTrigger>
                <TabsTrigger value="pdf" data-testid="tab-pdf" className="text-sm sm:text-base">
                  <Upload className="mr-2 h-4 w-4" />
                  Upload PDF
                </TabsTrigger>
              </TabsList>

              <TabsContent value="topic" className="space-y-2">
                <form onSubmit={handleTopicSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <Input
                      type="text"
                      placeholder="Type anything you want to learn about..."
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="text-base sm:text-lg h-12 sm:h-13 border-2 focus-visible:ring-2"
                      data-testid="input-topic"
                      autoFocus
                    />
                    <p className="text-xs sm:text-sm text-muted-foreground pl-1">
                      Try "photosynthesis", "binary search", or "Renaissance art"
                    </p>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full h-12 text-base font-medium"
                    disabled={!topic.trim() || isLoading}
                    data-testid="button-continue-topic"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Building your lessons...
                      </>
                    ) : (
                      <>
                        Let's learn this!
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </>
                    )}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="pdf">
                <form onSubmit={handleFileSubmit} className="space-y-5">
                  <div className="space-y-4">
                    <div className="border-2 border-dashed rounded-lg p-6 sm:p-8 text-center hover-elevate transition-colors">
                      <Input
                        type="file"
                        accept=".pdf"
                        onChange={handleFileChange}
                        className="hidden"
                        id="pdf-upload"
                        data-testid="input-pdf"
                      />
                      <label htmlFor="pdf-upload" className="cursor-pointer block">
                        <div className="mx-auto w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                          <Upload className="h-6 w-6 sm:h-7 sm:w-7 text-primary" />
                        </div>
                        <p className="text-base sm:text-lg font-medium mb-2">
                          {selectedFile ? selectedFile.name : 'Drop your PDF here, or click to browse'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          We'll break it down into bite-sized lessons (max 10MB)
                        </p>
                      </label>
                    </div>

                    {selectedFile && (
                      <div className="flex items-center justify-between p-4 bg-success/10 border border-success/20 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full bg-success/20 flex items-center justify-center flex-shrink-0">
                            <FileText className="h-5 w-5 text-success" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate max-w-xs">
                              {selectedFile.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Ready to analyze
                            </p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedFile(null)}
                          data-testid="button-remove-file"
                          className="flex-shrink-0"
                        >
                          Remove
                        </Button>
                      </div>
                    )}
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full h-12 text-base font-medium"
                    disabled={!selectedFile || isLoading}
                    data-testid="button-continue-pdf"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Analyzing your PDF...
                      </>
                    ) : (
                      <>
                        Create my lessons
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </>
                    )}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
        </motion.div>

        <div className="space-y-4">
          <p className="text-sm font-medium text-muted-foreground text-center">Need inspiration? Try one of these:</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {popularTopics.map((popularTopic) => (
              <Button
                key={popularTopic}
                variant="outline"
                size="sm"
                onClick={() => handlePopularTopicClick(popularTopic)}
                disabled={isLoading}
                data-testid={`button-topic-${popularTopic.toLowerCase().replace(/\s+/g, '-')}`}
                className="hover-elevate"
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
            My Dashboard
          </Button>
          <Button
            variant="outline"
            onClick={() => setLocation('/history')}
            data-testid="button-view-history"
            className="w-full sm:w-auto"
          >
            <History className="mr-2 h-4 w-4" />
            Learning History
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
