import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, BookOpen, Clock, CheckCircle2, Circle, ArrowLeft, Play } from "lucide-react";
import { useSession } from "@/lib/session-context";
import { ThemeToggle } from "@/components/ThemeToggle";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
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
        title: "Error",
        description: "Failed to start lesson. Please try again.",
        variant: "destructive"
      });
      console.error('Failed to start lesson:', error);
    }
  });

  if (isLoading) {
    return (
      <div className="h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <p className="text-muted-foreground">Collection not found</p>
            <Button className="mt-4" onClick={() => setLocation('/')} data-testid="button-back-home">
              Go Home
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

  return (
    <div className="min-h-screen bg-background">
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>

      <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation('/')}
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold font-heading" data-testid="text-collection-title">
              {collection.title}
            </h1>
            {collection.description && (
              <p className="text-muted-foreground mt-1" data-testid="text-collection-description">
                {collection.description}
              </p>
            )}
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle className="font-heading">Learning Progress</CardTitle>
                <CardDescription>
                  {completedLessons} of {collection.totalLessons} lessons completed
                </CardDescription>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Badge variant="outline" data-testid="badge-difficulty">
                  {collection.difficulty || 'beginner'}
                </Badge>
                <Badge variant="outline" data-testid="badge-duration">
                  <Clock className="mr-1 h-3 w-3" />
                  {collection.estimatedDuration || 0} min
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
              <div
                className="bg-primary h-full transition-all duration-500"
                style={{ width: `${progressPercentage}%` }}
                data-testid="progress-bar"
              />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold font-heading">Lessons</h2>
          {lessons.map((lesson, index) => {
            const status = getLessonStatus(lesson.id);
            const isLocked = index > 0 && getLessonStatus(lessons[index - 1].id) !== "completed";
            
            return (
              <Card key={lesson.id} className="hover-elevate" data-testid={`card-lesson-${index + 1}`}>
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 mt-1">
                      {status === "completed" ? (
                        <CheckCircle2 className="h-6 w-6 text-green-600" data-testid={`icon-completed-${lesson.id}`} />
                      ) : (
                        <Circle className="h-6 w-6 text-muted-foreground" data-testid={`icon-not-completed-${lesson.id}`} />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                        <h3 className="text-lg font-semibold" data-testid={`text-lesson-title-${index + 1}`}>
                          Lesson {lesson.lessonNumber}: {lesson.title}
                        </h3>
                        <div className="flex gap-2">
                          {lesson.estimatedDuration && (
                            <Badge variant="secondary" className="text-xs">
                              <Clock className="mr-1 h-3 w-3" />
                              {lesson.estimatedDuration} min
                            </Badge>
                          )}
                        </div>
                      </div>

                      {Array.isArray(lesson.objectives) && lesson.objectives.length > 0 && (
                        <div className="mb-3">
                          <p className="text-sm font-medium text-muted-foreground mb-1">Objectives:</p>
                          <ul className="text-sm text-muted-foreground space-y-1">
                            {lesson.objectives.slice(0, 3).map((objective: string, idx: number) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="text-primary mt-1">•</span>
                                <span>{objective}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <Button
                        onClick={() => startLessonMutation.mutate(lesson.id)}
                        disabled={isLocked || startLessonMutation.isPending}
                        data-testid={`button-start-lesson-${index + 1}`}
                        size="sm"
                      >
                        {startLessonMutation.isPending ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Starting...
                          </>
                        ) : (
                          <>
                            <Play className="mr-2 h-4 w-4" />
                            {status === "completed" ? "Review" : status === "in_progress" ? "Continue" : "Start"}
                          </>
                        )}
                      </Button>

                      {isLocked && (
                        <p className="text-xs text-muted-foreground mt-2">
                          Complete previous lesson to unlock
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
