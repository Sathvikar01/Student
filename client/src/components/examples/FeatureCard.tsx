import FeatureCard from '../FeatureCard';
import { Play, Brain, Clock } from 'lucide-react';

export default function FeatureCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6">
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
  );
}
