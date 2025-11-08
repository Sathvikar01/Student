import { Button } from "@/components/ui/button";
import { ArrowRight, Play } from "lucide-react";
import heroImage from "@assets/generated_images/Students_learning_with_technology_95625bab.png";

export default function Hero() {
  return (
    <div className="relative h-96 w-full overflow-hidden rounded-2xl">
      <img 
        src={heroImage} 
        alt="Students learning with technology" 
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/30" />
      
      <div className="relative h-full flex flex-col justify-center px-12 max-w-4xl">
        <h1 className="text-5xl font-bold text-white mb-4 font-heading">
          Adaptive Learning That Evolves With You
        </h1>
        <p className="text-xl text-white/90 mb-8 max-w-2xl leading-relaxed">
          Master algorithms and data structures through interactive visualizations and AI-powered personalized learning paths
        </p>
        <div className="flex gap-4">
          <Button 
            size="lg" 
            className="bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/20"
            data-testid="button-get-started"
          >
            Get Started <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
          <Button 
            size="lg" 
            variant="outline"
            className="bg-white/10 backdrop-blur-md border-white/30 text-white hover:bg-white/20"
            data-testid="button-watch-demo"
          >
            <Play className="mr-2 h-5 w-5" /> Watch Demo
          </Button>
        </div>
      </div>
    </div>
  );
}
