import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, CheckCircle2, Clock, Flame } from "lucide-react";

interface RecentTopic {
  id: string;
  title: string;
  score: number;
  completedAt: string;
}

interface DashboardStatsProps {
  recentTopics?: RecentTopic[];
  streak?: number;
}

export default function DashboardStats({ 
  recentTopics = [
    { id: '1', title: 'Bubble Sort', score: 85, completedAt: '2 hours ago' },
    { id: '2', title: 'Binary Search', score: 92, completedAt: '1 day ago' },
    { id: '3', title: 'Linked Lists', score: 78, completedAt: '2 days ago' }
  ],
  streak = 7
}: DashboardStatsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
          <CardTitle className="text-lg font-heading">Recent Topics</CardTitle>
          <TrendingUp className="h-5 w-5 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentTopics.map((topic) => (
              <div
                key={topic.id}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover-elevate cursor-pointer"
                data-testid={`topic-${topic.id}`}
                onClick={() => console.log('Topic clicked:', topic.title)}
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                  <div>
                    <p className="font-medium">{topic.title}</p>
                    <p className="text-sm text-muted-foreground">{topic.completedAt}</p>
                  </div>
                </div>
                <Badge 
                  className={`
                    ${topic.score >= 80 ? 'bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20' : ''}
                    ${topic.score >= 60 && topic.score < 80 ? 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20' : ''}
                    ${topic.score < 60 ? 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20' : ''}
                  `}
                  data-testid={`badge-score-${topic.id}`}
                >
                  {topic.score}%
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
          <CardTitle className="text-lg font-heading">Upcoming Reviews</CardTitle>
          <Clock className="h-5 w-5 text-muted-foreground" />
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4 p-4 bg-orange-500/10 rounded-lg border border-orange-500/20">
            <Flame className="h-8 w-8 text-orange-600 dark:text-orange-400" />
            <div>
              <p className="text-sm text-muted-foreground">Current Streak</p>
              <p className="text-3xl font-bold font-heading" data-testid="text-streak">{streak} days</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span>Quick Sort Flashcards</span>
              <span className="text-muted-foreground">Due today</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span>Merge Sort Quiz</span>
              <span className="text-muted-foreground">Due tomorrow</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span>DFS Algorithm Review</span>
              <span className="text-muted-foreground">Due in 3 days</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
