import { GoogleGenAI } from "@google/genai";
import type { Collection, Lesson, InsertLesson } from "@shared/schema";

function getGeminiClient(userApiKey?: string): GoogleGenAI {
  const apiKey = userApiKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "";
  if (!apiKey) {
    throw new Error("Gemini API key is required. Please provide your API key.");
  }
  return new GoogleGenAI({ apiKey });
}

interface LessonPlan {
  collectionTitle: string;
  description: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  estimatedDuration: number;
  totalLessons: number;
  lessons: Array<{
    lessonNumber: number;
    title: string;
    content: string;
    objectives: string[];
    estimatedDuration: number;
    difficulty: "beginner" | "intermediate" | "advanced";
    prerequisites: string[];
  }>;
}

export async function analyzePDFAndCreateLessonPlan(
  pdfText: string,
  userId: string,
  apiKey?: string
): Promise<LessonPlan> {

  const prompt = `You are an expert educational content designer. Analyze the following PDF content and create a comprehensive, adaptive lesson plan.

**Your goal:** Break down the content into digestible, sequential lessons that build upon each other. Each lesson should be self-contained but connect to the overall learning journey.

**Guidelines:**
1. **Analyze complexity:** Determine if this is beginner, intermediate, or advanced content
2. **Optimal chunking:** Create 3-6 lessons (adjust based on content depth)
3. **Progressive difficulty:** Each lesson should slightly increase in complexity
4. **Clear objectives:** Define what the student will learn in each lesson
5. **Estimated time:** Provide realistic time estimates (in minutes) for each lesson
6. **Prerequisites:** Note what concepts from previous lessons are needed

**PDF Content:**
${pdfText}

**Create a structured lesson plan that:**
- Has a clear collection title and description
- Breaks content into logical, sequential lessons
- Provides rich, detailed content for each lesson (not just summaries)
- Identifies learning objectives for each lesson
- Estimates completion time for the entire collection and each lesson
- Marks prerequisites for advanced lessons

Return a comprehensive lesson plan in the specified JSON format.`;

  const genAI = getGeminiClient(apiKey);
  const response = await genAI.models.generateContent({
    model: "gemini-2.5-flash",
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "object",
        properties: {
          collectionTitle: { type: "string" },
          description: { type: "string" },
          difficulty: { type: "string", enum: ["beginner", "intermediate", "advanced"] },
          estimatedDuration: { type: "number" },
          totalLessons: { type: "number" },
          lessons: {
            type: "array",
            items: {
              type: "object",
              properties: {
                lessonNumber: { type: "number" },
                title: { type: "string" },
                content: { type: "string" },
                objectives: { type: "array", items: { type: "string" } },
                estimatedDuration: { type: "number" },
                difficulty: { type: "string", enum: ["beginner", "intermediate", "advanced"] },
                prerequisites: { type: "array", items: { type: "string" } }
              },
              required: ["lessonNumber", "title", "content", "objectives", "estimatedDuration", "difficulty", "prerequisites"]
            }
          }
        },
        required: ["collectionTitle", "description", "difficulty", "estimatedDuration", "totalLessons", "lessons"]
      }
    },
    contents: prompt
  });

  let rawJson: string | undefined;
  if (typeof response.text === 'string') {
    rawJson = response.text;
  } else if (response.candidates?.[0]?.content?.parts?.[0]?.text) {
    rawJson = response.candidates[0].content.parts[0].text;
  }

  if (!rawJson) {
    throw new Error("Empty response from Gemini");
  }

  const lessonPlan = JSON.parse(rawJson) as LessonPlan;
  return lessonPlan;
}

export async function assessComprehension(
  lessonContent: string,
  quizResults: Array<{ questionId: string; isCorrect: boolean; timeSpent: number }>,
  chatHistory: Array<{ role: string; content: string }>,
  timeSpent: number,
  apiKey?: string
): Promise<{
  comprehensionScore: number;
  comprehensionLevel: "excellent" | "good" | "moderate" | "needs-review";
  shouldDeepen: boolean;
  needsReview: boolean;
  adaptiveRecommendation: string;
}> {

  const quizSuccessRate = quizResults.length > 0 
    ? (quizResults.filter(r => r.isCorrect).length / quizResults.length) * 100 
    : 0;
  
  const avgTimePerQuestion = quizResults.length > 0
    ? quizResults.reduce((sum, r) => sum + r.timeSpent, 0) / quizResults.length
    : 0;

  const chatEngagement = chatHistory.length;

  const prompt = `You are an expert learning analytics AI. Analyze a student's performance on a lesson and provide comprehensive insights.

**Lesson Content:**
${lessonContent.substring(0, 500)}...

**Performance Metrics:**
- Quiz Success Rate: ${quizSuccessRate}%
- Average Time Per Question: ${avgTimePerQuestion} seconds
- Chat Engagement (messages): ${chatEngagement}
- Total Time Spent on Lesson: ${Math.round(timeSpent / 60)} minutes

**Quiz Results:**
${JSON.stringify(quizResults, null, 2)}

**Chat History (last 3 messages):**
${JSON.stringify(chatHistory.slice(-3), null, 2)}

**Your Task:**
1. Calculate a comprehension score (0-100) based on:
   - Quiz accuracy (40% weight)
   - Question response time (20% weight - faster indicates better understanding, but too fast might indicate guessing)
   - Chat engagement quality (20% weight - relevant questions indicate deeper thinking)
   - Time spent (20% weight - adequate time indicates proper engagement)

2. Determine comprehension level:
   - excellent: Score 85-100, strong quiz performance, thoughtful questions
   - good: Score 70-84, solid understanding with minor gaps
   - moderate: Score 50-69, partial understanding, needs reinforcement
   - needs-review: Score < 50, significant gaps in understanding

3. Adaptive recommendations:
   - shouldDeepen: true if score > 80 AND student shows curiosity (good questions)
   - needsReview: true if score < 70 OR quiz success rate < 60%
   
4. Provide specific, actionable recommendation for next steps

Return your analysis in the specified JSON format.`;

  const genAI = getGeminiClient(apiKey);
  const response = await genAI.models.generateContent({
    model: "gemini-2.5-flash",
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "object",
        properties: {
          comprehensionScore: { type: "number" },
          comprehensionLevel: { type: "string", enum: ["excellent", "good", "moderate", "needs-review"] },
          shouldDeepen: { type: "boolean" },
          needsReview: { type: "boolean" },
          adaptiveRecommendation: { type: "string" }
        },
        required: ["comprehensionScore", "comprehensionLevel", "shouldDeepen", "needsReview", "adaptiveRecommendation"]
      }
    },
    contents: prompt
  });

  let rawJson: string | undefined;
  if (typeof response.text === 'string') {
    rawJson = response.text;
  } else if (response.candidates?.[0]?.content?.parts?.[0]?.text) {
    rawJson = response.candidates[0].content.parts[0].text;
  }

  if (!rawJson) {
    throw new Error("Empty response from Gemini");
  }

  const assessment = JSON.parse(rawJson);
  return assessment;
}

export async function generateAdaptiveLessonAdjustment(
  currentPlan: LessonPlan,
  performanceData: {
    lessonId: string;
    comprehensionScore: number;
    shouldDeepen: boolean;
    needsReview: boolean;
  }[],
  apiKey?: string
): Promise<{
  shouldAdjust: boolean;
  adjustmentType: "add_lessons" | "simplify_lessons" | "deepen_content" | "none";
  newTotalLessons: number;
  adjustedLessons: Array<{
    lessonNumber: number;
    title: string;
    content: string;
    objectives: string[];
    estimatedDuration: number;
    difficulty: string;
    prerequisites: string[];
  }>;
  reasoning: string;
}> {

  const avgComprehension = performanceData.reduce((sum, p) => sum + p.comprehensionScore, 0) / performanceData.length;
  const needsReviewCount = performanceData.filter(p => p.needsReview).length;
  const shouldDeepenCount = performanceData.filter(p => p.shouldDeepen).length;

  const prompt = `You are an adaptive curriculum designer AI. Based on student performance, decide if the lesson plan needs adjustment.

**Current Lesson Plan:**
- Total Lessons: ${currentPlan.totalLessons}
- Difficulty: ${currentPlan.difficulty}
- Collection: ${currentPlan.collectionTitle}

**Performance Summary:**
- Average Comprehension Score: ${avgComprehension.toFixed(1)}
- Lessons Needing Review: ${needsReviewCount}/${performanceData.length}
- Lessons Ready for Deeper Content: ${shouldDeepenCount}/${performanceData.length}

**Detailed Performance:**
${JSON.stringify(performanceData, null, 2)}

**Decision Criteria:**
1. If avg comprehension < 60 AND needsReview >= 50%: Add more foundational lessons OR simplify existing ones
2. If avg comprehension > 85 AND shouldDeepen >= 60%: Add deeper, more advanced lessons
3. If mixed performance: Adjust individual lessons (simplify some, deepen others)
4. Otherwise: Keep current plan

**Your Task:**
1. Decide if adjustment is needed
2. Specify adjustment type
3. If adjusting, provide complete revised lesson plan
4. Explain your reasoning

Return response in this format:
{
  "shouldAdjust": boolean,
  "adjustmentType": "add_lessons" | "simplify_lessons" | "deepen_content" | "none",
  "newTotalLessons": number,
  "adjustedLessons": [...] (only if shouldAdjust is true),
  "reasoning": "Clear explanation of why this adjustment was chosen"
}`;

  const genAI = getGeminiClient(apiKey);
  const response = await genAI.models.generateContent({
    model: "gemini-2.5-flash",
    config: {
      responseMimeType: "application/json"
    },
    contents: prompt
  });

  let rawJson: string | undefined;
  if (typeof response.text === 'string') {
    rawJson = response.text;
  } else if (response.candidates?.[0]?.content?.parts?.[0]?.text) {
    rawJson = response.candidates[0].content.parts[0].text;
  }

  if (!rawJson) {
    throw new Error("Empty response from Gemini");
  }

  const adjustment = JSON.parse(rawJson);
  return adjustment;
}
