import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Sparkles, Loader2, LayoutDashboard, History, Upload, FileText, X } from "lucide-react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useSession } from "@/lib/session-context";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/ThemeToggle";
import type { LearningSession } from "@shared/schema";

export default function TopicInput() {
  const [, setLocation] = useLocation();
  const [topic, setTopic] = useState("");
  const [selectedPdf, setSelectedPdf] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { setSessionData, userId } = useSession();
  const { toast } = useToast();

  const startSessionMutation = useMutation({
    mutationFn: async (topicTitle: string) => {
      const response = await apiRequest('POST', '/api/sessions/start', {
        userId,
        topicTitle,
        learningMode: 'explainer'
      });
      const session = await response.json() as LearningSession;
      
      if (selectedPdf) {
        const formData = new FormData();
        formData.append('pdf', selectedPdf);
        
        const uploadResponse = await fetch(`/api/sessions/${session.id}/upload-pdf`, {
          method: 'POST',
          body: formData,
          credentials: 'include',
        });
        
        if (!uploadResponse.ok) {
          const error = await uploadResponse.json();
          throw new Error(error.error || 'Failed to upload PDF');
        }
        
        const uploadData = await uploadResponse.json();
        console.log('PDF uploaded:', uploadData);
      }
      
      return { session, topicTitle };
    },
    onSuccess: ({ session, topicTitle }) => {
      setSessionData({
        sessionId: session.id,
        topicTitle,
        learningMode: 'explainer'
      });
      
      if (selectedPdf) {
        toast({
          title: "Session started!",
          description: `Your PDF has been uploaded. You can now ask questions about it!`,
        });
      }
      
      setTimeout(() => {
        setLocation('/learning');
      }, 0);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to start learning session. Please try again.",
        variant: "destructive"
      });
      console.error('Failed to start session:', error);
    }
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (file.type !== 'application/pdf') {
      toast({
        title: "Invalid File",
        description: "Please upload a PDF file.",
        variant: "destructive"
      });
      return;
    }
    
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Please upload a PDF smaller than 10MB.",
        variant: "destructive"
      });
      return;
    }
    
    setSelectedPdf(file);
  };

  const handleRemovePdf = () => {
    setSelectedPdf(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim()) {
      startSessionMutation.mutate(topic.trim());
    }
  };

  const handlePopularTopicClick = (popularTopic: string) => {
    setTopic(popularTopic);
    startSessionMutation.mutate(popularTopic);
  };

  const popularTopics = [
    "Bubble Sort",
    "Binary Search",
    "Linked Lists",
    "Hash Tables",
    "Dynamic Programming"
  ];

  return (
    <div className="h-screen bg-background overflow-y-auto flex items-center justify-center p-4 sm:p-6">
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-2xl space-y-6 sm:space-y-8">
        <div className="text-center space-y-3 sm:space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-primary/10 mb-2 sm:mb-4">
            <Sparkles className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-heading px-4">What do you want to learn?</h1>
          <p className="text-lg sm:text-xl text-muted-foreground px-4">
            Enter any topic you'd like to explore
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
                  placeholder="e.g., Photosynthesis, World War II, Calculus..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="text-base sm:text-lg h-11 sm:h-12"
                  data-testid="input-topic"
                  autoFocus
                />
              </div>

              <div className="border-2 border-dashed rounded-lg p-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                      <h4 className="font-semibold text-sm">Optional: Upload Study Materials</h4>
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      Upload a PDF textbook or notes to ask AI questions about it
                    </p>
                  </div>
                  <div className="w-full sm:w-auto">
                    {!selectedPdf ? (
                      <>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="application/pdf"
                          onChange={handleFileSelect}
                          className="hidden"
                          data-testid="input-pdf-upload"
                        />
                        <Button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          variant="outline"
                          size="sm"
                          className="w-full sm:w-auto"
                          data-testid="button-upload-pdf"
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Upload PDF
                        </Button>
                      </>
                    ) : (
                      <div className="flex items-center gap-2 bg-muted px-3 py-2 rounded-lg">
                        <FileText className="h-4 w-4 text-green-600" />
                        <div className="flex-1">
                          <p className="text-sm font-medium" data-testid="text-selected-filename">
                            {selectedPdf.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {(selectedPdf.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={handleRemovePdf}
                          data-testid="button-remove-pdf"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={!topic.trim() || startSessionMutation.isPending}
                data-testid="button-continue"
              >
                {startSessionMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    {selectedPdf ? 'Starting & Uploading...' : 'Starting...'}
                  </>
                ) : (
                  <>
                    Start Learning <ArrowRight className="ml-2 h-5 w-5" />
                  </>
                )}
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
                onClick={() => handlePopularTopicClick(popularTopic)}
                disabled={startSessionMutation.isPending}
                data-testid={`button-topic-${popularTopic.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {popularTopic}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-4">
          <Button
            variant="outline"
            onClick={() => setLocation('/phase1-dashboard')}
            data-testid="button-view-dashboard"
            className="w-full sm:w-auto"
          >
            <LayoutDashboard className="mr-2 h-4 w-4" />
            View Dashboard
          </Button>
          <Button
            variant="outline"
            onClick={() => setLocation('/history')}
            data-testid="button-view-history"
            className="w-full sm:w-auto"
          >
            <History className="mr-2 h-4 w-4" />
            View History
          </Button>
        </div>
      </div>
    </div>
  );
}
