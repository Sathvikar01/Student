import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowRight, GraduationCap, Loader2, LayoutDashboard, History, Upload, FileText, BookOpen } from "lucide-react";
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
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/5 overflow-y-auto relative">
      {/* Animated background elements */}
      <motion.div
        className="absolute top-20 right-10 w-[500px] h-[500px] bg-primary/10 rounded-full blur-3xl pointer-events-none"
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
        className="absolute bottom-20 left-10 w-[500px] h-[500px] bg-accent/10 rounded-full blur-3xl pointer-events-none"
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
      <header className="relative z-10 border-b border-border/50 bg-background/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
              <GraduationCap className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold tracking-tight">StudyCrew</h1>
              <p className="text-xs text-muted-foreground">Learn smarter, together</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/phase1-dashboard')}
              data-testid="button-view-dashboard"
              className="hidden sm:flex"
            >
              <LayoutDashboard className="mr-2 h-4 w-4" />
              Dashboard
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="relative z-10 container mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <motion.div 
          className="max-w-4xl mx-auto space-y-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Hero Section */}
          <div className="text-center space-y-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <h2 className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold tracking-tight leading-tight">
                Master anything,
                <br />
                <span className="text-primary">one lesson at a time</span>
              </h2>
            </motion.div>
            <motion.p 
              className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto font-serif"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.5 }}
            >
              Tell us what you want to learn. We'll create a personalized curriculum with interactive lessons, quizzes, and flashcards designed just for you.
            </motion.p>
          </div>

          {/* Input Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            <Card className="shadow-xl">
              <CardContent className="pt-6">
                <Tabs defaultValue="topic" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 mb-6">
                    <TabsTrigger value="topic" data-testid="tab-topic" className="text-sm sm:text-base">
                      <BookOpen className="mr-2 h-4 w-4" />
                      Choose a Topic
                    </TabsTrigger>
                    <TabsTrigger value="pdf" data-testid="tab-pdf" className="text-sm sm:text-base">
                      <Upload className="mr-2 h-4 w-4" />
                      Upload PDF
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="topic" className="space-y-4 min-h-[400px]">
                    <form onSubmit={handleTopicSubmit} className="space-y-4">
                      <div className="space-y-2">
                        <Input
                          type="text"
                          placeholder="What do you want to learn about?"
                          value={topic}
                          onChange={(e) => setTopic(e.target.value)}
                          className="text-base sm:text-lg h-14 focus-visible:ring-2"
                          data-testid="input-topic"
                          autoFocus
                        />
                      </div>

                      <Button
                        type="submit"
                        size="lg"
                        className="w-full h-14 text-base font-medium"
                        disabled={!topic.trim() || isLoading}
                        data-testid="button-continue-topic"
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            Creating your learning path...
                          </>
                        ) : (
                          <>
                            Start Learning
                            <ArrowRight className="ml-2 h-5 w-5" />
                          </>
                        )}
                      </Button>
                    </form>

                    {/* Popular Topics */}
                    <div className="pt-4 border-t">
                      <p className="text-sm font-medium text-muted-foreground mb-3">Popular topics:</p>
                      <div className="flex flex-wrap gap-2">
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
                  </TabsContent>

                  <TabsContent value="pdf" className="min-h-[400px]">
                    <form onSubmit={handleFileSubmit} className="space-y-4">
                      <div className="space-y-4">
                        <div className="border border-dashed rounded-lg p-8 sm:p-10 text-center hover-elevate transition-colors">
                          <Input
                            type="file"
                            accept=".pdf"
                            onChange={handleFileChange}
                            className="hidden"
                            id="pdf-upload"
                            data-testid="input-pdf"
                          />
                          <label htmlFor="pdf-upload" className="cursor-pointer block">
                            <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                              <Upload className="h-8 w-8 text-primary" />
                            </div>
                            <p className="text-lg font-medium mb-2">
                              {selectedFile ? selectedFile.name : 'Drop your PDF here, or click to browse'}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              We'll transform it into interactive lessons (max 10MB)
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
                        className="w-full h-14 text-base font-medium"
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
                            Create My Lessons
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

          {/* Features Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.5 }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8"
          >
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-primary/10 mx-auto flex items-center justify-center mb-3">
                <BookOpen className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-lg">Structured Lessons</h3>
              <p className="text-sm text-muted-foreground">
                Break down complex topics into digestible, sequential lessons
              </p>
            </div>
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-accent/10 mx-auto flex items-center justify-center mb-3">
                <svg className="h-6 w-6 text-accent-text dark:text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <h3 className="font-semibold text-lg">Interactive Quizzes</h3>
              <p className="text-sm text-muted-foreground">
                Test your knowledge with AI-generated questions
              </p>
            </div>
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-primary/10 mx-auto flex items-center justify-center mb-3">
                <svg className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h3 className="font-semibold text-lg">Smart Flashcards</h3>
              <p className="text-sm text-muted-foreground">
                Reinforce learning with spaced repetition
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
