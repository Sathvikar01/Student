import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ExternalLink, Key, Copy, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const API_KEY_STORAGE_KEY = "gemini_api_key";

export function ApiKeySetup() {
  const [open, setOpen] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [showSteps, setShowSteps] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const storedKey = localStorage.getItem(API_KEY_STORAGE_KEY);
    if (!storedKey) {
      setOpen(true);
    }
  }, []);

  const handleSaveKey = () => {
    if (!apiKey.trim()) {
      toast({
        title: "API Key Required",
        description: "Please enter your Gemini API key to continue.",
        variant: "destructive",
      });
      return;
    }

    if (!apiKey.startsWith("AIza")) {
      toast({
        title: "Invalid API Key",
        description: "Gemini API keys typically start with 'AIza'. Please check your key.",
        variant: "destructive",
      });
      return;
    }

    localStorage.setItem(API_KEY_STORAGE_KEY, apiKey);
    setOpen(false);
    toast({
      title: "Success!",
      description: "Your API key has been saved. You can now start learning!",
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Link copied to clipboard",
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl font-display">
            <Key className="h-6 w-6 text-primary" />
            Welcome to StudyCrew!
          </DialogTitle>
          <DialogDescription className="text-base">
            To get started with AI-powered learning, you'll need a free Gemini API key from Google.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Quick Setup */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Quick Setup</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSteps(!showSteps)}
                data-testid="button-toggle-steps"
              >
                {showSteps ? "Hide" : "Show"} detailed guide
              </Button>
            </div>

            {showSteps && (
              <Alert className="bg-primary/5 border-primary/20">
                <AlertDescription className="space-y-3">
                  <p className="font-semibold">How to get your free Gemini API key:</p>
                  <ol className="space-y-2 list-decimal list-inside ml-2">
                    <li>Visit Google AI Studio (link below)</li>
                    <li>Sign in with your Google account</li>
                    <li>Click on "Get API Key" in the left sidebar</li>
                    <li>Click "Create API Key" button</li>
                    <li>Choose "Create API key in new project" or select an existing project</li>
                    <li>Copy your API key and paste it below</li>
                  </ol>
                  <div className="flex items-center gap-2 mt-4 p-3 bg-background rounded-md border">
                    <ExternalLink className="h-4 w-4 text-primary flex-shrink-0" />
                    <code className="text-sm flex-1 break-all">https://aistudio.google.com/app/apikey</code>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => copyToClipboard("https://aistudio.google.com/app/apikey")}
                      data-testid="button-copy-link"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </AlertDescription>
              </Alert>
            )}

            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => window.open("https://aistudio.google.com/app/apikey", "_blank")}
                className="flex items-center gap-2"
                data-testid="button-open-ai-studio"
              >
                <ExternalLink className="h-4 w-4" />
                Open Google AI Studio
              </Button>
            </div>
          </div>

          {/* API Key Input */}
          <div className="space-y-3">
            <Label htmlFor="apiKey" className="text-base font-semibold">
              Enter your API Key
            </Label>
            <div className="space-y-2">
              <Input
                id="apiKey"
                type="password"
                placeholder="AIza..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="font-mono"
                data-testid="input-api-key"
              />
              <p className="text-xs text-muted-foreground">
                Your API key is stored locally in your browser and forwarded securely to Google Gemini through our backend. It is never stored on our servers.
              </p>
            </div>
          </div>

          {/* Important Notes */}
          <Alert>
            <CheckCircle2 className="h-4 w-4 text-primary" />
            <AlertDescription className="space-y-2">
              <p className="font-semibold">Important notes:</p>
              <ul className="space-y-1 list-disc list-inside ml-2 text-sm">
                <li>The Gemini API is free to use within generous quota limits</li>
                <li>Your API key is stored securely in your browser only</li>
                <li>The key is sent to Google Gemini through our backend but never stored there</li>
                <li>Never share your API key with others</li>
              </ul>
            </AlertDescription>
          </Alert>

          {/* Action Button */}
          <Button
            onClick={handleSaveKey}
            className="w-full"
            size="lg"
            data-testid="button-save-key"
          >
            Save API Key & Start Learning
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function getStoredApiKey(): string | null {
  return localStorage.getItem(API_KEY_STORAGE_KEY);
}

export function clearStoredApiKey(): void {
  localStorage.removeItem(API_KEY_STORAGE_KEY);
}
