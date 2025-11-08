import AppHeader from "@/components/AppHeader";
import ProgressCircle from "@/components/ProgressCircle";
import DashboardStats from "@/components/DashboardStats";
import TopicCard from "@/components/TopicCard";
import { Button } from "@/components/ui/button";
import { BookOpen } from "lucide-react";
import { useLocation } from "wouter";

export default function Dashboard() {
  const [, setLocation] = useLocation();

  const recommendedTopics = [
    {
      title: "Merge Sort",
      description: "Learn the divide-and-conquer approach to sorting with merge operations",
      difficulty: "Intermediate" as const,
      duration: "25 min"
    },
    {
      title: "Hash Tables",
      description: "Master constant-time lookups with key-value pair data structures",
      difficulty: "Intermediate" as const,
      duration: "30 min"
    },
    {
      title: "Binary Trees",
      description: "Understand hierarchical data structures and tree traversal algorithms",
      difficulty: "Beginner" as const,
      duration: "35 min"
    },
    {
      title: "Graph Algorithms",
      description: "Explore DFS, BFS, and shortest path algorithms for graph traversal",
      difficulty: "Advanced" as const,
      duration: "45 min"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      
      <main className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-bold font-heading">Welcome back!</h1>
          <p className="text-lg sm:text-xl text-muted-foreground">Continue your learning journey</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          <ProgressCircle 
            score={73} 
            label="Overall Mastery"
            description="Across all topics"
          />
          <div className="lg:col-span-2">
            <DashboardStats />
          </div>
        </div>

        <section className="space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h2 className="text-xl sm:text-2xl font-bold font-heading">Recommended for You</h2>
            <Button 
              variant="outline" 
              onClick={() => setLocation('/browse')}
              data-testid="button-browse-all"
              className="w-full sm:w-auto"
            >
              <BookOpen className="mr-2 h-4 w-4" />
              Browse All Topics
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {recommendedTopics.map((topic) => (
              <TopicCard
                key={topic.title}
                {...topic}
                onClick={() => setLocation('/learn')}
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
