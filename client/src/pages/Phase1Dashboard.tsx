import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, TrendingUp, Target, Zap, Award, Trophy, BookOpen, Brain, Star, Flame, ArrowLeft, History, Home, GraduationCap } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/lib/session-context";
import { motion } from "framer-motion";
import { AchievementBadge, type Achievement } from "@/components/AchievementBadge";
import { ThemeToggle } from "@/components/ThemeToggle";
import type { StudentProfile, LearningSession, QuizAttempt } from "@shared/schema";
import logoImage from "@assets/WhatsApp Image 2025-11-09 at 06.48.57_4224eed8_1762651163248.jpg";

interface HistoryItem {
  session: LearningSession;
  attempt: QuizAttempt | null;
}

export default function Phase1Dashboard() {
  const [, setLocation] = useLocation();
  const { userId, topicTitle, clearSession } = useSession();

  const { data: profile, isLoading: profileLoading } = useQuery<StudentProfile>({
    queryKey: ['/api/profiles', userId],
    enabled: !!userId
  });

  const { data: history, isLoading: historyLoading } = useQuery<HistoryItem[]>({
    queryKey: ['/api/profiles', userId, 'history'],
    enabled: !!userId
  });

  const isLoading = profileLoading || historyLoading;

  const getMasteryColor = (score: number) => {
    if (score >= 80) return "text-primary dark:text-primary";
    return "text-accent-text dark:text-accent";
  };

  const getMasteryBadge = (score: number) => {
    if (score >= 90) return { label: "Expert", color: "from-primary via-primary/90 to-accent" };
    if (score >= 80) return { label: "Advanced", color: "from-primary to-primary" };
    if (score >= 70) return { label: "Proficient", color: "from-accent to-accent" };
    if (score >= 60) return { label: "Intermediate", color: "from-accent/80 to-accent" };
    return { label: "Beginner", color: "from-primary/60 to-primary/80" };
  };

  const currentMastery = profile?.overallMastery || 0;
  const weakAreas = (profile?.weakAreas || []) as { topic: string; score: number }[];
  const completedTopics = (profile?.topicsCompleted || []) as string[];
  const lastSession = history && history.length > 0 ? history[history.length - 1] : null;
  const lastScore = lastSession?.attempt?.score || 0;
  const totalLessons = history?.length || 0;

  // Check for streak achievement: ANY 3 consecutive lessons with 80%+ (once achieved, stays unlocked)
  const hasStreak = (() => {
    if (!history || history.length < 3) return false;
    
    // Scan entire history for any run of 3 consecutive 80%+ scores
    for (let i = 0; i <= history.length - 3; i++) {
      const threeInARow = history.slice(i, i + 3);
      if (threeInARow.every(h => (h.attempt?.score || 0) >= 80)) {
        return true;
      }
    }
    return false;
  })();

  // Calculate achievements
  const achievements: Achievement[] = [
    {
      id: "first-lesson",
      title: "First Step",
      description: "Complete your first lesson",
      icon: BookOpen,
      color: "from-primary to-primary",
      unlocked: totalLessons >= 1
    },
    {
      id: "quick-learner",
      title: "Quick Learner",
      description: "Complete 5 lessons",
      icon: Zap,
      color: "from-accent to-accent",
      unlocked: totalLessons >= 5,
      progress: Math.min(totalLessons, 5),
      maxProgress: 5
    },
    {
      id: "quiz-master",
      title: "Quiz Master",
      description: "Score 90% or higher on a quiz",
      icon: Trophy,
      color: "from-primary via-primary to-accent",
      unlocked: history?.some(h => (h.attempt?.score || 0) >= 90) || false
    },
    {
      id: "dedicated",
      title: "Dedicated",
      description: "Complete 10 lessons",
      icon: Award,
      color: "from-accent via-accent to-primary",
      unlocked: totalLessons >= 10,
      progress: Math.min(totalLessons, 10),
      maxProgress: 10
    },
    {
      id: "streak-master",
      title: "On Fire",
      description: "3 lessons in a row with 80%+",
      icon: Flame,
      color: "from-accent to-accent/80",
      unlocked: hasStreak
    },
    {
      id: "genius",
      title: "Genius",
      description: "Achieve 95% average mastery",
      icon: Brain,
      color: "from-primary via-accent to-primary",
      unlocked: currentMastery >= 95
    },
  ];

  const handleStartNew = () => {
    clearSession();
    setLocation('/');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/5 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        >
          <GraduationCap className="h-12 w-12 text-primary" />
        </motion.div>
      </div>
    );
  }

  const unlockedCount = achievements.filter(a => a.unlocked).length;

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
                className="h-16 w-16 rounded-full bg-gradient-to-br from-primary/10 to-accent/10 p-1 flex items-center justify-center"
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
                <p className="text-xs text-muted-foreground">Your Learning Dashboard</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/history')}
              data-testid="button-history"
              className="hidden sm:flex"
            >
              <History className="mr-2 h-4 w-4" />
              History
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="relative z-10 container mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Stats Overview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-4"
          >
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Overall Mastery</p>
                    <p className="text-3xl font-bold font-display mt-1">{currentMastery}%</p>
                  </div>
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                    <Target className="h-7 w-7 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Lessons Completed</p>
                    <p className="text-3xl font-bold font-display mt-1">{totalLessons}</p>
                  </div>
                  <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center">
                    <BookOpen className="h-7 w-7 text-accent-text dark:text-accent" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Achievements</p>
                    <p className="text-3xl font-bold font-display mt-1">{unlockedCount}/{achievements.length}</p>
                  </div>
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                    <Trophy className="h-7 w-7 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Achievement Badges */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="font-display flex items-center gap-2">
                  <Star className="h-5 w-5 text-primary" />
                  Your Achievements
                </CardTitle>
                <CardDescription>
                  Unlock badges by completing lessons and mastering topics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
                  {achievements.map((achievement, index) => (
                    <motion.div
                      key={achievement.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.1 * index, duration: 0.3 }}
                    >
                      <AchievementBadge achievement={achievement} size="md" showProgress />
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Current Progress */}
          {lastSession && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="font-display">Latest Progress</CardTitle>
                  <CardDescription>{topicTitle || lastSession.session.topicTitle}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex flex-col sm:flex-row items-center gap-8">
                    <div className="relative">
                      <svg className="transform -rotate-90" width="160" height="160">
                        <circle
                          cx="80"
                          cy="80"
                          r="70"
                          stroke="currentColor"
                          strokeWidth="10"
                          fill="none"
                          className="text-muted/20"
                        />
                        <circle
                          cx="80"
                          cy="80"
                          r="70"
                          stroke="currentColor"
                          strokeWidth="10"
                          fill="none"
                          strokeDasharray={440}
                          strokeDashoffset={440 - (lastScore / 100) * 440}
                          className={`${getMasteryColor(lastScore)} transition-all duration-500`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className={`text-4xl font-bold ${getMasteryColor(lastScore)} font-display`} data-testid="text-mastery-score">
                          {lastScore}%
                        </span>
                        <span className="text-xs text-muted-foreground uppercase tracking-wide">
                          {getMasteryBadge(lastScore).label}
                        </span>
                      </div>
                    </div>

                    <div className="flex-1 w-full space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">Overall Understanding</span>
                          <span className="text-sm text-muted-foreground">{currentMastery}%</span>
                        </div>
                        <Progress value={currentMastery} className="h-2" />
                      </div>

                      <Button
                        onClick={handleStartNew}
                        className="w-full sm:w-auto"
                        data-testid="button-start-new"
                      >
                        Start New Topic <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Topics Mastered */}
          {completedTopics.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="font-display flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Topics Mastered
                  </CardTitle>
                  <CardDescription>
                    Your learning journey so far
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-3">
                    {completedTopics.map((topic, index) => {
                      const topicHistory = history?.filter(h => h.session.topicTitle === topic) || [];
                      const avgScore = topicHistory.length > 0
                        ? topicHistory.reduce((sum, h) => sum + (h.attempt?.score || 0), 0) / topicHistory.length
                        : 0;
                      const badge = getMasteryBadge(avgScore);
                      
                      return (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.05 * index }}
                          whileHover={{ scale: 1.05 }}
                          className={`inline-flex flex-col items-start gap-1 px-4 py-2.5 bg-gradient-to-br ${badge.color} text-white rounded-lg shadow-md`}
                          data-testid={`badge-topic-${index}`}
                        >
                          <span className="font-semibold text-sm">{topic}</span>
                          <div className="flex items-center gap-2 text-xs opacity-90">
                            <Star className="h-3 w-3" />
                            <span>{badge.label}</span>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Areas to Improve */}
          {weakAreas.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="font-display text-accent-text dark:text-accent">
                    Keep Practicing
                  </CardTitle>
                  <CardDescription>Topics where you scored below 70%</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {weakAreas.map((area, index) => (
                      <div key={index} className="space-y-2" data-testid={`weak-area-${index}`}>
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{area.topic}</span>
                          <span className={`font-semibold ${getMasteryColor(area.score)}`}>
                            {area.score}%
                          </span>
                        </div>
                        <Progress value={area.score} className="h-2" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
