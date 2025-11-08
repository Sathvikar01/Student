import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SessionProvider } from "@/lib/session-context";
import Landing from "@/pages/Landing";
import TopicInput from "@/pages/TopicInput";
import ModeSelection from "@/pages/ModeSelection";
import LearningScreen from "@/pages/LearningScreen";
import QuizScreen from "@/pages/QuizScreen";
import ResultsScreen from "@/pages/ResultsScreen";
import FlashcardsScreen from "@/pages/FlashcardsScreen";
import Phase1Dashboard from "@/pages/Phase1Dashboard";
import Dashboard from "@/pages/Dashboard";
import Browse from "@/pages/Browse";
import Learn from "@/pages/Learn";
import Quiz from "@/pages/Quiz";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/topic-input" component={TopicInput} />
      <Route path="/mode-selection" component={ModeSelection} />
      <Route path="/learning" component={LearningScreen} />
      <Route path="/quiz-screen" component={QuizScreen} />
      <Route path="/results" component={ResultsScreen} />
      <Route path="/flashcards" component={FlashcardsScreen} />
      <Route path="/phase1-dashboard" component={Phase1Dashboard} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/browse" component={Browse} />
      <Route path="/learn" component={Learn} />
      <Route path="/quiz" component={Quiz} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </SessionProvider>
    </QueryClientProvider>
  );
}

export default App;
