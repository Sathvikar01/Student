import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Sparkles } from "lucide-react";
import { useLocation } from "wouter";

export default function TopicInput() {
  const [, setLocation] = useLocation();
  const [topic, setTopic] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim()) {
      sessionStorage.setItem('selectedTopic', topic.trim());
      setLocation('/mode-selection');
    }
  };

  const popularTopics = [
    "Bubble Sort",
    "Binary Search",
    "Linked Lists",
    "Hash Tables",
    "Dynamic Programming"
  ];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-2xl space-y-8">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <Sparkles className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold font-heading">What do you want to learn?</h1>
          <p className="text-xl text-muted-foreground">
            Enter any algorithm or data structure topic
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading">Enter Your Topic</CardTitle>
            <CardDescription>
              Be specific or general - our AI will adapt to your level
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Input
                  type="text"
                  placeholder="e.g., Bubble Sort, Binary Trees, DFS..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="text-lg h-12"
                  data-testid="input-topic"
                  autoFocus
                />
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={!topic.trim()}
                data-testid="button-continue"
              >
                Continue <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground text-center">Popular topics:</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {popularTopics.map((popularTopic) => (
              <Button
                key={popularTopic}
                variant="outline"
                size="sm"
                onClick={() => setTopic(popularTopic)}
                data-testid={`button-topic-${popularTopic.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {popularTopic}
              </Button>
            ))}
          </div>
        </div>

        <div className="text-center">
          <Button
            variant="ghost"
            onClick={() => setLocation('/')}
            data-testid="button-back"
          >
            ← Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
}
