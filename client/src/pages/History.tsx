import { useQuery, useMutation } from "@tanstack/react-query";
import { useSession } from "@/lib/session-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Clock, MessageSquare, Eye, Calendar, Code2, Sparkles, Trash2, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { useLocation } from "wouter";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { LearningSession, ChatMessage, GeneratedVisualization } from "@shared/schema";

export default function History() {
  const { userId } = useSession();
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
        title: "Session deleted",
        description: "The learning session has been permanently deleted.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete session. Please try again.",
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

  if (isLoading) {
    return (
      <div className="h-screen bg-background flex flex-col overflow-hidden">
        <header className="border-b flex-shrink-0">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => setLocation('/')}
                data-testid="button-back"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <h1 className="text-2xl font-bold font-heading">Learning History</h1>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">
          <div className="container mx-auto px-6 py-8">
            <div className="space-y-4">
              <Skeleton className="h-12 w-64" />
              <Skeleton className="h-40 w-full" />
              <Skeleton className="h-40 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  const sortedSessions = sessions?.sort((a, b) => 
    new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
  ) || [];

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      <header className="border-b flex-shrink-0">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setLocation('/')}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-2xl font-bold font-heading">Learning History</h1>
          </div>
        </div>
      </header>
      
      <main className="flex-1 overflow-y-auto">
        <div className="container mx-auto px-6 py-8 space-y-8">
        <div className="space-y-2">
          <p className="text-xl text-muted-foreground">Review your past learning sessions</p>
        </div>

        {sortedSessions.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No learning sessions yet. Start your first topic!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {sortedSessions.map((session) => (
              <Card key={session.id} className="hover-elevate" data-testid={`card-session-${session.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1 flex-1">
                      <CardTitle className="text-2xl font-heading" data-testid={`text-session-topic-${session.id}`}>
                        {session.topicTitle}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span data-testid={`text-session-date-${session.id}`}>
                          {formatDate(session.startedAt)}
                        </span>
                      </CardDescription>
                    </div>
                    <div className="flex gap-2 items-start">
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
                            <AlertDialogTitle>Delete Learning Session?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete the session for <strong>"{session.topicTitle}"</strong>? 
                              This will permanently delete all chat history, visualizations, and quiz data. 
                              This action cannot be undone.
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
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      <span data-testid={`text-session-time-${session.id}`}>
                        {Math.round(session.timeSpent / 60)} min
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" />
                      <span data-testid={`text-session-messages-${session.id}`}>
                        {getChatHistoryLength(session)} messages
                      </span>
                    </div>
                    {hasVisualization(session) && (
                      <div className="flex items-center gap-2">
                        <Code2 className="h-4 w-4" />
                        <span className="text-primary">Visualization generated</span>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    {getChatHistoryLength(session) > 0 && (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" data-testid={`button-view-chat-${session.id}`}>
                            <MessageSquare className="mr-2 h-4 w-4" />
                            View Chat History
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[80vh]" aria-describedby="chat-history-description">
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                              <Sparkles className="h-5 w-5 text-primary" />
                              Chat History: {session.topicTitle}
                            </DialogTitle>
                            <p id="chat-history-description" className="sr-only">
                              View the complete conversation history for this learning session
                            </p>
                          </DialogHeader>
                          <ScrollArea className="h-[60vh] pr-4">
                            <div className="space-y-4">
                              {(session.chatHistory as ChatMessage[] || [])
                                .filter(msg => 
                                  !(msg.role === 'user' && 
                                    msg.content.includes('Please teach me about') && 
                                    msg.content.includes('Structure your explanation'))
                                )
                                .map((message, idx) => (
                                  <div 
                                    key={idx} 
                                    className={`p-4 rounded-lg ${
                                      message.role === 'user' 
                                        ? 'bg-primary/10 ml-8' 
                                        : 'bg-muted mr-8'
                                    }`}
                                    data-testid={`chat-message-${idx}`}
                                  >
                                    <div className="flex items-center gap-2 mb-2">
                                      <Badge variant={message.role === 'user' ? 'default' : 'secondary'}>
                                        {message.role === 'user' ? 'You' : 'AI Tutor'}
                                      </Badge>
                                      <span className="text-xs text-muted-foreground">
                                        {format(new Date(message.timestamp), 'h:mm a')}
                                      </span>
                                    </div>
                                    <div className="prose prose-sm dark:prose-invert max-w-none">
                                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                        {message.content}
                                      </ReactMarkdown>
                                    </div>
                                  </div>
                                ))}
                            </div>
                          </ScrollArea>
                        </DialogContent>
                      </Dialog>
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
                            <DialogTitle className="flex items-center gap-2">
                              <Code2 className="h-5 w-5 text-primary" />
                              Visualization: {session.topicTitle}
                            </DialogTitle>
                            <p id="visualization-description" className="sr-only">
                              Interactive visualization generated for this learning topic
                            </p>
                          </DialogHeader>
                          <div className="space-y-4 overflow-y-auto flex-1 pr-2">
                            <div className="bg-muted p-4 rounded-lg">
                              <h4 className="font-semibold mb-2">Instructions:</h4>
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
            ))}
          </div>
        )}
        </div>
      </main>
    </div>
  );
}
