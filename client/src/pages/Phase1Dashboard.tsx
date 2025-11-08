import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, TrendingUp, AlertCircle, Lightbulb } from "lucide-react";
import { useLocation } from "wouter";

export default function Phase1Dashboard() {
  const [, setLocation] = useLocation();

  const currentTopic = {
    title: "Bubble Sort",
    mastery: 80,
    completedAt: "Just now"
  };

  const weakAreas = [
    { topic: "Time Complexity Analysis", score: 50 },
    { topic: "Space Complexity", score: 60 }
  ];

  const nextStep = {
    type: "next_topic",
    title: "Binary Search",
    reason: "You've mastered Bubble Sort! Ready for the next challenge."
  };

  const getMasteryColor = (score: number) => {
    if (score >= 80) return "text-green-600 dark:text-green-400";
    if (score >= 60) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-6 py-4">
          <h1 className="text-2xl font-bold font-heading">Learning Dashboard</h1>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading">Current Topic Mastery</CardTitle>
              <CardDescription>{currentTopic.title} - {currentTopic.completedAt}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-center">
                <div className="relative inline-flex items-center justify-center">
                  <svg className="transform -rotate-90" width="200" height="200">
                    <circle
                      cx="100"
                      cy="100"
                      r="80"
                      stroke="currentColor"
                      strokeWidth="12"
                      fill="none"
                      className="text-muted"
                    />
                    <circle
                      cx="100"
                      cy="100"
                      r="80"
                      stroke="currentColor"
                      strokeWidth="12"
                      fill="none"
                      strokeDasharray={502}
                      strokeDashoffset={502 - (currentTopic.mastery / 100) * 502}
                      className={`${getMasteryColor(currentTopic.mastery)} transition-all duration-500`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-5xl font-bold ${getMasteryColor(currentTopic.mastery)} font-heading`} data-testid="text-mastery-score">
                      {currentTopic.mastery}%
                    </span>
                    <span className="text-sm text-muted-foreground">Mastery</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    Overall Understanding
                  </span>
                  <span>{currentTopic.mastery}%</span>
                </div>
                <Progress value={currentTopic.mastery} className="h-2" />
              </div>
            </CardContent>
          </Card>

          {weakAreas.length > 0 && (
            <Card className="border-yellow-500/50">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <AlertCircle className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                  <CardTitle className="font-heading">Areas to Improve</CardTitle>
                </div>
                <CardDescription>Topics where you scored below 70%</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {weakAreas.map((area, index) => (
                    <div key={index} className="space-y-2">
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
          )}

          <Card className="border-primary/50 bg-primary/5">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Lightbulb className="h-6 w-6 text-primary" />
                <CardTitle className="font-heading">Recommended Next Step</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h3 className="text-xl font-semibold font-heading">{nextStep.title}</h3>
                <p className="text-muted-foreground">{nextStep.reason}</p>
              </div>
              <Button
                size="lg"
                onClick={() => setLocation('/topic-input')}
                data-testid="button-next-topic"
              >
                Start Next Topic <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </CardContent>
          </Card>

          <div className="text-center">
            <Button
              variant="outline"
              onClick={() => setLocation('/')}
              data-testid="button-home"
            >
              ← Back to Home
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
