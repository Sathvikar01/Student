import { useQuery, useMutation } from "@tanstack/react-query";
import { useSession } from "@/lib/session-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Clock, MessageSquare, Eye, Calendar, Code2, Trash2, ArrowLeft, Home } from "lucide-react";
import { format } from "date-fns";
import { useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/ThemeToggle";
import { motion } from "framer-motion";
import type { LearningSession, ChatMessage, GeneratedVisualization } from "@shared/schema";
import logoImage from "@assets/WhatsApp Image 2025-11-09 at 06.48.57_4224eed8_1762651163248.jpg";

export default function History() {
  const { userId, setSessionData } = useSession();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: sessions, isLoading } = useQuery<LearningSession[]>({
    queryKey: ['/api/users', userId, 'sessions'],
    queryFn: async () => {
      const response = await fetch(`/api/users/${userId}/sessions`);
      if (!response.ok) {
        throw new Error('Failed to fetch sessions');
      }
      return response.json();
    },
    enabled: !!userId
  });

  const deleteSessionMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      await apiRequest('DELETE', `/api/sessions/${sessionId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', userId, 'sessions'] });
      toast({
        title: "Session deleted!",
        description: "Your learning session has been removed.",
      });
    },
    onError: (error) => {
      toast({
        title: "Oops, something went wrong",
        description: "Couldn't delete the session. Want to try again?",
        variant: "destructive"
      });
      console.error('Failed to delete session:', error);
    }
  });

  const formatDate = (date: Date) => {
    return format(new Date(date), 'MMM d, yyyy h:mm a');
  };

  const getChatHistoryLength = (session: LearningSession) => {
    if (!Array.isArray(session.chatHistory)) return 0;
    const chatMessages = session.chatHistory as ChatMessage[];
    return chatMessages.filter(msg => 
      !(msg.role === 'user' && 
        msg.content.includes('Please teach me about') && 
        msg.content.includes('Structure your explanation'))
    ).length;
  };

  const hasVisualization = (session: LearningSession) => {
    return !!session.generatedVisualization;
  };

  const handleViewChat = (session: LearningSession) => {
    setSessionData({
      sessionId: session.id,
      topicTitle: session.topicTitle,
      learningMode: session.learningMode as "visual" | "explainer"
    });
    setLocation('/learning');
  };

  const sortedSessions = sessions?.sort((a, b) => 
    new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
  ) || [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/5 overflow-y-auto relative">
        {/* Animated background elements */}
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

        <header className="relative z-10 border-b border-border/50 bg-background/80 backdrop-blur-md sticky top-0">
          <div className="container mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => setLocation('/')}
                data-testid="button-back"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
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
                  <p className="text-xs text-muted-foreground">Your Learning History</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation('/')}
                data-testid="button-home"
                className="hidden sm:flex"
              >
                <Home className="mr-2 h-4 w-4" />
                Home
              </Button>
              <ThemeToggle />
            </div>
          </div>
        </header>

        <main className="relative z-10 container mx-auto px-4 sm:px-6 py-8">
          <div className="max-w-5xl mx-auto space-y-6">
            <Skeleton className="h-12 w-64" />
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        </main>
      </div>
    );
  }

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
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setLocation('/')}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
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
                <p className="text-xs text-muted-foreground">Your Learning History</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/')}
              data-testid="button-home"
              className="hidden sm:flex"
            >
              <Home className="mr-2 h-4 w-4" />
              Home
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>
      
      <main className="relative z-10 container mx-auto px-4 sm:px-6 py-8">
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Hero Section */}
          <motion.div 
            className="space-y-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl sm:text-4xl font-display font-bold">
              Your Learning Journey
            </h2>
            <p className="text-lg text-muted-foreground">
              Every great achievement starts with a single lesson. Here's your story!
            </p>
          </motion.div>

          {sortedSessions.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <Card>
                <CardContent className="py-16 text-center">
                  <div className="space-y-4">
                    <div className="w-16 h-16 rounded-full bg-primary/10 mx-auto flex items-center justify-center">
                      <Clock className="h-8 w-8 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-display font-semibold mb-2">
                        Ready to start learning?
                      </h3>
                      <p className="text-muted-foreground mb-6">
                        No sessions yet. Pick a topic and begin your adventure!
                      </p>
                      <Button onClick={() => setLocation('/')}>
                        Start Your First Topic
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <div className="space-y-4">
              {sortedSessions.map((session, index) => (
                <motion.div
                  key={session.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index, duration: 0.5 }}
                >
                  <Card className="hover-elevate transition-all" data-testid={`card-session-${session.id}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-2 flex-1">
                          <CardTitle className="text-2xl font-display" data-testid={`text-session-topic-${session.id}`}>
                            {session.topicTitle}
                          </CardTitle>
                          <CardDescription className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            <span data-testid={`text-session-date-${session.id}`}>
                              {formatDate(session.startedAt)}
                            </span>
                          </CardDescription>
                        </div>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              className="text-destructive hover:text-destructive hover:bg-destructive/10"
                              disabled={deleteSessionMutation.isPending}
                              data-testid={`button-delete-${session.id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle className="font-display">Delete Learning Session?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete the session for <strong>"{session.topicTitle}"</strong>? 
                                This will permanently remove all chat history, visualizations, and quiz data. 
                                This can't be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel 
                                disabled={deleteSessionMutation.isPending}
                                data-testid={`button-cancel-delete-${session.id}`}
                              >
                                Cancel
                              </AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteSessionMutation.mutate(session.id)}
                                disabled={deleteSessionMutation.isPending}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                data-testid={`button-confirm-delete-${session.id}`}
                              >
                                {deleteSessionMutation.isPending ? 'Deleting...' : 'Delete Session'}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex flex-wrap gap-6 text-sm">
                        <div className="flex items-center gap-2 text-accent-text dark:text-accent">
                          <MessageSquare className="h-4 w-4" />
                          <span className="font-medium" data-testid={`text-session-messages-${session.id}`}>
                            {getChatHistoryLength(session)} messages
                          </span>
                        </div>
                        {hasVisualization(session) && (
                          <div className="flex items-center gap-2 text-primary">
                            <Code2 className="h-4 w-4" />
                            <span className="font-medium">Visualization created</span>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2 flex-wrap">
                        {getChatHistoryLength(session) > 0 && (
                          <Button 
                            variant="outline" 
                            onClick={() => handleViewChat(session)}
                            data-testid={`button-view-chat-${session.id}`}
                          >
                            <MessageSquare className="mr-2 h-4 w-4" />
                            View Chat History
                          </Button>
                        )}

                        {hasVisualization(session) && (
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" data-testid={`button-view-viz-${session.id}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                View Visualization
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-6xl max-h-[90vh] flex flex-col" aria-describedby="visualization-description">
                              <DialogHeader className="flex-shrink-0">
                                <DialogTitle className="flex items-center gap-2 font-display">
                                  <Code2 className="h-5 w-5 text-primary" />
                                  Visualization: {session.topicTitle}
                                </DialogTitle>
                                <p id="visualization-description" className="sr-only">
                                  Interactive visualization generated for this learning topic
                                </p>
                              </DialogHeader>
                              <div className="space-y-4 overflow-y-auto flex-1 pr-2">
                                <div className="bg-muted p-4 rounded-lg">
                                  <h4 className="font-semibold mb-2 font-display">Instructions:</h4>
                                  <p className="text-sm text-muted-foreground">
                                    {(session.generatedVisualization as GeneratedVisualization)?.instructions || 'Interact with the visualization below'}
                                  </p>
                                </div>
                                <div className="border rounded-lg overflow-hidden bg-white dark:bg-gray-900">
                                  <iframe
                                    srcDoc={(session.generatedVisualization as GeneratedVisualization)?.code}
                                    className="w-full h-[600px]"
                                    sandbox="allow-scripts"
                                    title={`Visualization for ${session.topicTitle}`}
                                  />
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
