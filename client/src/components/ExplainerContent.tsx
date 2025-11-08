import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Lightbulb, List, Code, Zap } from "lucide-react";

export default function ExplainerContent() {
  return (
    <Card>
      <CardContent className="p-6">
        <Tabs defaultValue="intuition" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="intuition" className="gap-2" data-testid="tab-intuition">
              <Lightbulb className="h-4 w-4" />
              <span className="hidden sm:inline">Intuition</span>
            </TabsTrigger>
            <TabsTrigger value="steps" className="gap-2" data-testid="tab-steps">
              <List className="h-4 w-4" />
              <span className="hidden sm:inline">Steps</span>
            </TabsTrigger>
            <TabsTrigger value="pseudocode" className="gap-2" data-testid="tab-pseudocode">
              <Code className="h-4 w-4" />
              <span className="hidden sm:inline">Pseudocode</span>
            </TabsTrigger>
            <TabsTrigger value="complexity" className="gap-2" data-testid="tab-complexity">
              <Zap className="h-4 w-4" />
              <span className="hidden sm:inline">Complexity</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="intuition" className="space-y-4" data-testid="content-intuition">
            <h3 className="text-2xl font-heading font-semibold">How Bubble Sort Works</h3>
            <p className="text-base leading-relaxed text-foreground">
              Bubble Sort is like organizing a deck of cards by repeatedly comparing adjacent pairs and swapping them if they're in the wrong order.
            </p>
            <div className="bg-accent/50 border-l-4 border-primary p-4 rounded-md">
              <p className="text-sm font-medium mb-2">Key Insight</p>
              <p className="text-base leading-relaxed">
                After each complete pass through the array, the largest unsorted element "bubbles up" to its correct position at the end.
              </p>
            </div>
          </TabsContent>

          <TabsContent value="steps" className="space-y-4" data-testid="content-steps">
            <h3 className="text-2xl font-heading font-semibold">Algorithm Steps</h3>
            <div className="space-y-4">
              {[
                "Start at the beginning of the array",
                "Compare the first two adjacent elements",
                "If they are in wrong order, swap them",
                "Move to the next pair and repeat",
                "Continue until the end of the array",
                "Repeat the entire process for remaining unsorted elements",
                "Stop when no swaps are needed"
              ].map((step, index) => (
                <div key={index} className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-semibold text-primary">{index + 1}</span>
                  </div>
                  <p className="text-base leading-relaxed pt-1">{step}</p>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="pseudocode" className="space-y-4" data-testid="content-pseudocode">
            <h3 className="text-2xl font-heading font-semibold">Pseudocode</h3>
            <pre className="bg-muted p-6 rounded-lg overflow-x-auto text-sm font-mono leading-relaxed">
{`function bubbleSort(array):
    n = length of array
    
    for i from 0 to n-1:
        swapped = false
        
        for j from 0 to n-i-2:
            if array[j] > array[j+1]:
                swap(array[j], array[j+1])
                swapped = true
        
        if not swapped:
            break
    
    return array`}
            </pre>
          </TabsContent>

          <TabsContent value="complexity" className="space-y-4" data-testid="content-complexity">
            <h3 className="text-2xl font-heading font-semibold">Time & Space Complexity</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-6 space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Time Complexity (Best)</p>
                  <p className="text-3xl font-bold font-mono text-green-600 dark:text-green-400">O(n)</p>
                  <p className="text-sm text-muted-foreground">Already sorted array</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Time Complexity (Worst)</p>
                  <p className="text-3xl font-bold font-mono text-red-600 dark:text-red-400">O(n²)</p>
                  <p className="text-sm text-muted-foreground">Reverse sorted array</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Space Complexity</p>
                  <p className="text-3xl font-bold font-mono text-blue-600 dark:text-blue-400">O(1)</p>
                  <p className="text-sm text-muted-foreground">In-place sorting</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
