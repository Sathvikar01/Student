import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, BookOpen, Clock, CheckCircle2, Circle, ArrowLeft, Play, Lock, Sparkles } from "lucide-react";
import { useSession } from "@/lib/session-context";
import { ThemeToggle } from "@/components/ThemeToggle";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import type { Collection, Lesson, UserLessonProgress, LearningSession } from "@shared/schema";

export default function CollectionView() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { userId, setSessionData } = useSession();
  const { toast } = useToast();

  const { data, isLoading } = useQuery<{
    collection: Collection;
    lessons: Lesson[];
    progress: UserLessonProgress[];
  }>({
    queryKey: ['/api/collections', id],
    queryFn: async () => {
      const response = await fetch(`/api/collections/${id}?userId=${userId}`, {
        credentials: "include"
      });
      if (!response.ok) {
        throw new Error(`${response.status}: ${response.statusText}`);
      }
      return await response.json();
    },
    enabled: !!id && !!userId
  });

  const startLessonMutation = useMutation({
    mutationFn: async (lessonId: string) => {
      const response = await apiRequest('POST', `/api/lessons/${lessonId}/start`, {
        userId,
        collectionId: id
      });
      return await response.json() as { session: LearningSession; lesson: Lesson; progress: UserLessonProgress };
    },
    onSuccess: ({ session, lesson }) => {
      setSessionData({
        sessionId: session.id,
        topicTitle: lesson.title,
        learningMode: 'explainer',
        collectionId: id,
        lessonId: lesson.id
      });
      queryClient.invalidateQueries({ queryKey: ['/api/collections', id] });
      setTimeout(() => {
        setLocation('/learning');
      }, 0);
    },
    onError: (error) => {
      toast({
        title: "Couldn't start the lesson",
        description: "Something went wrong. Want to try again?",
        variant: "destructive"
      });
      console.error('Failed to start lesson:', error);
    }
  });

  if (isLoading) {
    return (
      <div className="h-screen bg-background flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading your lessons...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md border-2">
          <CardContent className="pt-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-muted mx-auto flex items-center justify-center">
              <BookOpen className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium mb-1">Collection not found</p>
              <p className="text-sm text-muted-foreground">This learning path doesn't exist or has been removed</p>
            </div>
            <Button onClick={() => setLocation('/')} data-testid="button-back-home">
              Back to home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { collection, lessons, progress } = data;

  const getLessonStatus = (lessonId: string): "completed" | "in_progress" | "not_started" => {
    const lessonProgress = progress.find(p => p.lessonId === lessonId);
    return lessonProgress?.status as any || "not_started";
  };

  const completedLessons = progress.filter(p => p.status === "completed").length;
  const progressPercentage = Math.round((completedLessons / collection.totalLessons) * 100);
  const isAllComplete = completedLessons === collection.totalLessons;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/5 relative overflow-hidden">
      {/* Animated background elements */}
      <motion.div
        className="absolute top-20 right-0 w-96 h-96 bg-success/10 rounded-full blur-3xl pointer-events-none"
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      <motion.div
        className="absolute bottom-20 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none"
        animate={{
          scale: [1.3, 1, 1.3],
          opacity: [0.4, 0.2, 0.4],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>

      <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation('/')}
            data-testid="button-back"
            className="flex-shrink-0"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-heading truncate" data-testid="text-collection-title">
              {collection.title}
            </h1>
            {collection.description && (
              <p className="text-sm sm:text-base text-muted-foreground mt-1" data-testid="text-collection-description">
                {collection.description}
              </p>
            )}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
        <Card className="border-2 hover-elevate">
          <CardHeader className="pb-4">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <CardTitle className="font-heading text-xl">
                    {isAllComplete ? "You did it!" : "Your Progress"}
                  </CardTitle>
                </div>
                <CardDescription className="text-base">
                  {isAllComplete 
                    ? `Amazing work! You've completed all ${collection.totalLessons} lessons`
                    : `${completedLessons} of ${collection.totalLessons} ${completedLessons === 1 ? 'lesson' : 'lessons'} completed${completedLessons > 0 ? ' – keep going!' : ''}`
                  }
                </CardDescription>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Badge variant="outline" className="capitalize" data-testid="badge-difficulty">
                  {collection.difficulty || 'beginner'}
                </Badge>
                <Badge variant="outline" data-testid="badge-duration">
                  <Clock className="mr-1 h-3 w-3" />
                  {collection.estimatedDuration || 0} min total
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="relative w-full bg-muted rounded-full h-3 overflow-hidden">
              <div
                className="bg-primary h-full transition-all duration-700 ease-out"
                style={{ width: `${progressPercentage}%` }}
                data-testid="progress-bar"
              />
            </div>
            {progressPercentage > 0 && (
              <p className="text-xs sm:text-sm text-muted-foreground mt-2 text-center">
                {progressPercentage}% complete
              </p>
            )}
          </CardContent>
        </Card>
        </motion.div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-semibold font-heading">Your Learning Path</h2>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Sparkles className="h-4 w-4" />
              <span className="hidden sm:inline">{collection.totalLessons} lessons</span>
            </div>
          </div>

          {lessons.map((lesson, index) => {
            const status = getLessonStatus(lesson.id);
            const isLocked = index > 0 && getLessonStatus(lessons[index - 1].id) !== "completed";
            
            return (
              <Card 
                key={lesson.id} 
                className={`transition-all ${!isLocked ? 'hover-elevate border-2' : 'opacity-75'}`}
                data-testid={`card-lesson-${index + 1}`}
              >
                <CardContent className="p-5 sm:p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 mt-1">
                      {status === "completed" ? (
                        <div className="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center">
                          <CheckCircle2 className="h-5 w-5 text-success" data-testid={`icon-completed-${lesson.id}`} />
                        </div>
                      ) : isLocked ? (
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                          <Lock className="h-4 w-4 text-muted-foreground" data-testid={`icon-locked-${lesson.id}`} />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <Circle className="h-5 w-5 text-primary" data-testid={`icon-not-completed-${lesson.id}`} />
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                        <h3 className="text-base sm:text-lg font-semibold font-heading" data-testid={`text-lesson-title-${index + 1}`}>
                          {lesson.lessonNumber}. {lesson.title}
                        </h3>
                        <div className="flex gap-2">
                          {status === "completed" && (
                            <Badge variant="secondary" className="text-xs bg-success/10 text-success border-success/20">
                              Completed
                            </Badge>
                          )}
                          {lesson.estimatedDuration && (
                            <Badge variant="secondary" className="text-xs">
                              <Clock className="mr-1 h-3 w-3" />
                              {lesson.estimatedDuration} min
                            </Badge>
                          )}
                        </div>
                      </div>

                      {Array.isArray(lesson.objectives) && lesson.objectives.length > 0 && (
                        <div className="mb-4">
                          <p className="text-sm font-medium text-muted-foreground mb-2">What you'll learn:</p>
                          <ul className="text-sm text-muted-foreground space-y-1.5">
                            {lesson.objectives.slice(0, 3).map((objective: string, idx: number) => (
                              <li key={idx} className="flex items-start gap-2.5">
                                <span className="text-primary mt-0.5 flex-shrink-0 font-bold">·</span>
                                <span>{objective}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="flex items-center gap-3">
                        <Button
                          onClick={() => startLessonMutation.mutate(lesson.id)}
                          disabled={isLocked || startLessonMutation.isPending}
                          data-testid={`button-start-lesson-${index + 1}`}
                          size="default"
                          className={status === "completed" ? "" : ""}
                        >
                          {startLessonMutation.isPending ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Loading...
                            </>
                          ) : (
                            <>
                              <Play className="mr-2 h-4 w-4" />
                              {status === "completed" ? "Review Lesson" : status === "in_progress" ? "Continue Learning" : "Start Lesson"}
                            </>
                          )}
                        </Button>

                        {isLocked && (
                          <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
                            <Lock className="h-3.5 w-3.5" />
                            <span>Complete lesson {index} first</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {isAllComplete && (
          <Card className="border-2 border-success/30 bg-success/5">
            <CardContent className="p-6 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-success/10 mx-auto flex items-center justify-center">
                <Sparkles className="h-8 w-8 text-success" />
              </div>
              <div>
                <h3 className="text-lg font-semibold font-heading mb-1">Congratulations!</h3>
                <p className="text-sm text-muted-foreground">
                  You've mastered this topic. Ready to learn something new?
                </p>
              </div>
              <Button onClick={() => setLocation('/')} variant="outline">
                Start a new topic
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
