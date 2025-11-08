import { Button } from "@/components/ui/button";
import Hero from "@/components/Hero";
import FeatureCard from "@/components/FeatureCard";
import { Play, Brain, Clock, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";

export default function Landing() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">L</span>
            </div>
            <span className="font-heading font-bold text-xl">LearnAdapt</span>
          </div>
          <Button onClick={() => setLocation('/topic-input')} data-testid="button-start-learning">
            Start Learning
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-6 py-12 space-y-20">
        <section>
          <Hero />
        </section>

        <section className="space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-4xl font-bold font-heading">Why Choose LearnAdapt?</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              A personalized learning platform that adapts to your pace and style
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FeatureCard 
              icon={Play}
              title="Visual Learning"
              description="Watch algorithms come to life with interactive animations and step-by-step visualizations"
            />
            <FeatureCard 
              icon={Brain}
              title="AI-Powered Quizzes"
              description="Automatically generated quizzes that adapt to your understanding and learning style"
            />
            <FeatureCard 
              icon={Clock}
              title="Spaced Repetition"
              description="Smart scheduling ensures you review concepts at the optimal time for retention"
            />
          </div>
        </section>

        <section className="space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-4xl font-bold font-heading">How It Works</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Your personalized learning journey in four simple steps
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { num: 1, title: "Choose Topic", desc: "Select what you want to learn" },
              { num: 2, title: "Pick Style", desc: "Visual or text-based learning" },
              { num: 3, title: "Learn & Quiz", desc: "Master concepts with adaptive tests" },
              { num: 4, title: "Review", desc: "Spaced repetition keeps it fresh" }
            ].map((step) => (
              <div key={step.num} className="text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                  <span className="text-2xl font-bold text-primary font-heading">{step.num}</span>
                </div>
                <h3 className="text-xl font-semibold font-heading">{step.title}</h3>
                <p className="text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-primary/5 rounded-2xl p-12 text-center space-y-6 border">
          <h2 className="text-4xl font-bold font-heading">Ready to Start Learning?</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Join thousands of students mastering algorithms and data structures
          </p>
          <Button 
            size="lg" 
            onClick={() => setLocation('/topic-input')}
            data-testid="button-get-started-cta"
          >
            Get Started Free <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </section>
      </main>

      <footer className="border-t mt-20">
        <div className="container mx-auto px-6 py-8 text-center text-muted-foreground">
          <p>&copy; 2025 LearnAdapt. Adaptive learning for everyone.</p>
        </div>
      </footer>
    </div>
  );
}
