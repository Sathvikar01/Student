import AppHeader from "@/components/AppHeader";
import TopicCard from "@/components/TopicCard";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

export default function Browse() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("all");

  const allTopics = [
    {
      title: "Bubble Sort",
      description: "Learn how to sort arrays by repeatedly swapping adjacent elements",
      difficulty: "Beginner" as const,
      duration: "15 min",
      progress: 75
    },
    {
      title: "Binary Search",
      description: "Efficiently find elements in sorted arrays using divide and conquer",
      difficulty: "Beginner" as const,
      duration: "20 min",
      progress: 30
    },
    {
      title: "Insertion Sort",
      description: "Build a sorted array one element at a time with efficient insertion",
      difficulty: "Beginner" as const,
      duration: "18 min",
      progress: 0
    },
    {
      title: "Quick Sort",
      description: "Master the divide-and-conquer sorting algorithm with partitioning",
      difficulty: "Intermediate" as const,
      duration: "30 min",
      progress: 0
    },
    {
      title: "Merge Sort",
      description: "Learn the divide-and-conquer approach to sorting with merge operations",
      difficulty: "Intermediate" as const,
      duration: "25 min",
      progress: 0
    },
    {
      title: "Hash Tables",
      description: "Master constant-time lookups with key-value pair data structures",
      difficulty: "Intermediate" as const,
      duration: "30 min",
      progress: 0
    },
    {
      title: "Binary Trees",
      description: "Understand hierarchical data structures and tree traversal algorithms",
      difficulty: "Intermediate" as const,
      duration: "35 min",
      progress: 0
    },
    {
      title: "Graph Algorithms",
      description: "Explore DFS, BFS, and shortest path algorithms for graph traversal",
      difficulty: "Advanced" as const,
      duration: "45 min",
      progress: 0
    },
    {
      title: "Red-Black Trees",
      description: "Understand self-balancing binary search trees and their operations",
      difficulty: "Advanced" as const,
      duration: "50 min",
      progress: 0
    },
    {
      title: "Dynamic Programming",
      description: "Solve complex problems by breaking them into simpler subproblems",
      difficulty: "Advanced" as const,
      duration: "60 min",
      progress: 0
    }
  ];

  const filteredTopics = allTopics.filter(topic => {
    const matchesSearch = topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         topic.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDifficulty = difficultyFilter === "all" || topic.difficulty === difficultyFilter;
    return matchesSearch && matchesDifficulty;
  });

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      
      <main className="container mx-auto px-6 py-8 space-y-8">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold font-heading">Browse Topics</h1>
          <p className="text-xl text-muted-foreground">Explore our comprehensive algorithm library</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search topics..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search-topics"
            />
          </div>
          <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
            <SelectTrigger className="w-full sm:w-48" data-testid="select-difficulty">
              <SlidersHorizontal className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Difficulty" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="Beginner">Beginner</SelectItem>
              <SelectItem value="Intermediate">Intermediate</SelectItem>
              <SelectItem value="Advanced">Advanced</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Showing {filteredTopics.length} of {allTopics.length} topics
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredTopics.map((topic) => (
              <TopicCard
                key={topic.title}
                {...topic}
                onClick={() => setLocation('/learn')}
              />
            ))}
          </div>
        </div>

        {filteredTopics.length === 0 && (
          <div className="text-center py-12">
            <p className="text-xl text-muted-foreground">No topics found matching your criteria</p>
          </div>
        )}
      </main>
    </div>
  );
}
