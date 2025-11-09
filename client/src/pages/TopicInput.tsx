import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Loader2, LayoutDashboard, Upload, BookOpen, Search, Sparkles, Clock } from "lucide-react";
import { useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useSession } from "@/lib/session-context";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/ThemeToggle";
import { motion } from "framer-motion";
import type { Collection, Lesson } from "@shared/schema";
import logoImage from "@assets/WhatsApp Image 2025-11-09 at 06.48.57_4224eed8_1762651163248.jpg";

export default function TopicInput() {
  const [, setLocation] = useLocation();
  const [topic, setTopic] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const { userId } = useSession();
  const { toast } = useToast();

  // Fetch user's collections for learning history
  const { data: collectionsData } = useQuery({
    queryKey: ['/api/users', userId, 'collections'],
    enabled: !!userId,
  });

  const collections = (collectionsData as { collections: Collection[] })?.collections || [];
  const recentCollections = collections.slice(0, 3);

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
        title: "Your learning adventure begins!",
        description: `We've crafted ${collection.totalLessons} amazing lessons for you`,
      });
      setTimeout(() => {
        setLocation(`/collections/${collection.id}`);
      }, 100);
    },
    onError: (error) => {
      toast({
        title: "Oops, something went wrong!",
        description: error instanceof Error ? error.message : "Let's try that again?",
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
          title: "Hmm, that's not quite right",
          description: "We need a PDF file to work our magic!",
          variant: "destructive"
        });
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "Whoa, that's a big file!",
          description: "Let's keep it under 10MB so we can process it quickly",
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
    "Data Structures & Algorithms", 
    "Photosynthesis",
    "World War II",
    "Creative Writing",
    "Spanish for Beginners"
  ];

  const isLoading = createCollectionMutation.isPending;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/5 overflow-y-auto relative">
      {/* Vibrant animated background elements */}
      <motion.div
        className="absolute top-20 right-10 w-[600px] h-[600px] bg-primary/15 rounded-full blur-3xl pointer-events-none"
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.4, 0.6, 0.4],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      <motion.div
        className="absolute bottom-20 left-10 w-[600px] h-[600px] bg-accent/15 rounded-full blur-3xl pointer-events-none"
        animate={{
          scale: [1.3, 1, 1.3],
          opacity: [0.6, 0.4, 0.6],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      {/* Header */}
      <header className="relative z-10 border-b border-border/50 bg-background/80 backdrop-blur-md sticky top-0">
        <div className="container mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <motion.div
              className="h-12 w-12 rounded-full bg-gradient-to-br from-primary/10 to-accent/10 p-1 flex items-center justify-center"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <img 
                src={logoImage} 
                alt="StudyCrew" 
                className="h-full w-full object-contain rounded-full"
              />
            </motion.div>
            <div>
              <h1 className="text-2xl font-display font-bold tracking-tight">StudyCrew</h1>
              <p className="text-xs text-muted-foreground">Learn together, achieve more!</p>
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
      <div className="relative z-10 container mx-auto px-4 sm:px-6 py-8">
        <motion.div 
          className="max-w-5xl mx-auto space-y-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Hero Section with Google-style search */}
          <div className="text-center space-y-6 py-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1, duration: 0.5 }}
            >
              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold tracking-tight leading-tight mb-4">
                What do you want to 
                <br />
                <span className="bg-gradient-to-r from-primary via-primary/90 to-accent bg-clip-text text-transparent">
                  master today?
                </span>
              </h2>
              <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
                Type anything you're curious about. We'll build a complete learning path just for you! 
              </p>
            </motion.div>

            {/* Google-style floating search bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="max-w-3xl mx-auto"
            >
              <form onSubmit={handleTopicSubmit}>
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="relative flex items-center bg-card rounded-full shadow-2xl border border-border/50 hover:shadow-primary/10 hover:border-primary/30 transition-all duration-300">
                    <Search className="absolute left-5 h-5 w-5 text-muted-foreground" />
                    <Input
                      type="text"
                      placeholder="Try 'Quantum Physics', 'Spanish Grammar', or anything..."
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="pl-14 pr-32 h-14 sm:h-16 text-base sm:text-lg border-0 rounded-full bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
                      data-testid="input-topic"
                      autoFocus
                    />
                    <Button
                      type="submit"
                      size="lg"
                      className="absolute right-2 rounded-full px-6 h-10 sm:h-12"
                      disabled={!topic.trim() || isLoading}
                      data-testid="button-continue-topic"
                    >
                      {isLoading ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-4 w-4" />
                          Go!
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </form>

              {/* Quick upload button */}
              <div className="mt-4 flex items-center justify-center gap-3">
                <span className="text-sm text-muted-foreground">or</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowFileUpload(!showFileUpload)}
                  className="text-primary hover:text-primary"
                  data-testid="button-toggle-pdf-upload"
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Upload a PDF instead
                </Button>
              </div>
            </motion.div>

            {/* PDF Upload Section (collapsible) */}
            {showFileUpload && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="max-w-2xl mx-auto"
              >
                <Card>
                  <CardContent className="pt-6">
                    <form onSubmit={handleFileSubmit} className="space-y-4">
                      <div className="border border-dashed rounded-lg p-6 text-center hover-elevate transition-colors">
                        <Input
                          type="file"
                          accept=".pdf"
                          onChange={handleFileChange}
                          className="hidden"
                          id="pdf-upload"
                          data-testid="input-pdf"
                        />
                        <label htmlFor="pdf-upload" className="cursor-pointer block">
                          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                            <Upload className="h-6 w-6 text-primary" />
                          </div>
                          <p className="font-medium mb-1">
                            {selectedFile ? selectedFile.name : 'Drop your PDF here'}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Max 10MB • We'll turn it into awesome lessons!
                          </p>
                        </label>
                      </div>

                      {selectedFile && (
                        <Button
                          type="submit"
                          size="lg"
                          className="w-full"
                          disabled={isLoading}
                          data-testid="button-continue-pdf"
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                              Creating magic...
                            </>
                          ) : (
                            <>
                              Create My Lessons
                              <ArrowRight className="ml-2 h-5 w-5" />
                            </>
                          )}
                        </Button>
                      )}
                    </form>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>

          {/* Learning History Section */}
          {recentCollections.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-display font-bold flex items-center gap-2">
                  <Clock className="h-6 w-6 text-primary" />
                  Continue Your Journey
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setLocation('/phase1-dashboard')}
                  className="text-primary"
                  data-testid="button-view-all-history"
                >
                  View all
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {recentCollections.map((collection, index) => (
                  <motion.div
                    key={collection.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 + index * 0.1, duration: 0.4 }}
                  >
                    <Card 
                      className="hover-elevate transition-all duration-300 group"
                      data-testid={`collection-card-${index}`}
                    >
                      <CardContent className="pt-6">
                        <div className="space-y-3">
                          <div className="flex items-start justify-between">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0">
                              <BookOpen className="h-5 w-5 text-white" />
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {collection.totalLessons} lessons
                            </span>
                          </div>
                          <div>
                            <h4 className="font-semibold line-clamp-2 group-hover:text-primary transition-colors">
                              {collection.title}
                            </h4>
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                              {collection.description}
                            </p>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="w-full group-hover:bg-primary/10 group-hover:text-primary"
                            onClick={() => setLocation(`/collections/${collection.id}`)}
                            data-testid={`button-continue-collection-${index}`}
                          >
                            Continue learning
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Popular Topics - More compact */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.5 }}
            className="space-y-4 pb-6"
          >
            <h3 className="text-2xl font-display font-bold text-center">
              Popular Right Now
            </h3>
            <div className="flex flex-wrap justify-center gap-2">
              {popularTopics.map((popularTopic, index) => (
                <motion.div
                  key={popularTopic}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.8 + index * 0.05, duration: 0.3 }}
                >
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePopularTopicClick(popularTopic)}
                    disabled={isLoading}
                    data-testid={`button-topic-${popularTopic.toLowerCase().replace(/\s+/g, '-')}`}
                    className="hover-elevate hover:border-primary/50 hover:text-primary transition-all"
                  >
                    {popularTopic}
                  </Button>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Quick Features - More compact and energetic */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.5 }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-8"
          >
            <div className="text-center space-y-2 p-4 rounded-lg hover-elevate transition-all">
              <div className="w-10 h-10 rounded-full bg-primary/10 mx-auto flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-primary" />
              </div>
              <h4 className="font-display font-semibold">Smart Lessons</h4>
              <p className="text-sm text-muted-foreground">
                Bite-sized, perfectly paced
              </p>
            </div>
            <div className="text-center space-y-2 p-4 rounded-lg hover-elevate transition-all">
              <div className="w-10 h-10 rounded-full bg-accent/10 mx-auto flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-accent-text dark:text-accent" />
              </div>
              <h4 className="font-display font-semibold">AI-Powered</h4>
              <p className="text-sm text-muted-foreground">
                Quizzes that adapt to you
              </p>
            </div>
            <div className="text-center space-y-2 p-4 rounded-lg hover-elevate transition-all">
              <div className="w-10 h-10 rounded-full bg-primary/10 mx-auto flex items-center justify-center">
                <svg className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h4 className="font-display font-semibold">Flashcards</h4>
              <p className="text-sm text-muted-foreground">
                Remember more, faster
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
