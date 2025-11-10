import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { generateQuiz, generateFlashcards, calculateMasteryLevel, generateVisualization, chatWithAI } from "./gemini";
import { analyzePDFAndCreateLessonPlan } from "./lesson-planner";
import { extractTextFromPDF, validatePDFSize, validatePDFType } from "./pdf-processor";
import type { QuizAnswer, InteractionLog, ChatMessage, GeneratedVisualization } from "@shared/schema";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

function getApiKeyFromRequest(req: any): string | undefined {
  return req.headers['x-gemini-api-key'] as string | undefined;
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/sessions/start", async (req, res) => {
    try {
      const { userId, topicTitle, learningMode } = req.body;

      if (!userId || !topicTitle || !learningMode) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const session = await storage.createSession({
        userId,
        topicTitle,
        learningMode,
        timeSpent: 0
      });

      let profile = await storage.getStudentProfile(userId);
      if (!profile) {
        profile = await storage.createStudentProfile({ userId });
      }

      console.log(`[Session Started] ID: ${session.id}, Topic: ${topicTitle}, Mode: ${learningMode}`);

      res.json(session);
    } catch (error) {
      console.error("Error starting session:", error);
      res.status(500).json({ error: "Failed to start session" });
    }
  });

  app.get("/api/sessions/:id", async (req, res) => {
    try {
      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      const chatHistoryLength = Array.isArray(session.chatHistory) ? session.chatHistory.length : 0;
      console.log(`[Session GET] ID: ${session.id}, Chat History: ${chatHistoryLength} messages`);
      res.json(session);
    } catch (error) {
      console.error("Error fetching session:", error);
      res.status(500).json({ error: "Failed to fetch session" });
    }
  });

  app.get("/api/users/:userId/sessions", async (req, res) => {
    try {
      const sessions = await storage.getUserSessions(req.params.userId);
      console.log(`[Get User Sessions] User: ${req.params.userId}, Found: ${sessions.length} sessions`);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching user sessions:", error);
      res.status(500).json({ error: "Failed to fetch sessions" });
    }
  });

  app.delete("/api/sessions/:id", async (req, res) => {
    try {
      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      await storage.deleteSession(req.params.id);
      console.log(`[Session Deleted] ID: ${req.params.id}, Topic: ${session.topicTitle}`);
      
      res.json({ success: true, message: "Session deleted successfully" });
    } catch (error) {
      console.error("Error deleting session:", error);
      res.status(500).json({ error: "Failed to delete session" });
    }
  });

  app.post("/api/sessions/:id/interactions", async (req, res) => {
    try {
      const { event, metadata } = req.body;

      if (!event) {
        return res.status(400).json({ error: "Missing event" });
      }

      const log: InteractionLog = {
        event,
        timestamp: Date.now(),
        metadata
      };

      await storage.logInteraction(req.params.id, log);
      console.log(`[Interaction Logged] Session: ${req.params.id}, Event: ${event}`);

      res.json({ success: true });
    } catch (error) {
      console.error("Error logging interaction:", error);
      res.status(500).json({ error: "Failed to log interaction" });
    }
  });

  app.put("/api/sessions/:id/complete", async (req, res) => {
    try {
      const { timeSpent } = req.body;

      const updated = await storage.updateSession(req.params.id, {
        completedAt: new Date(),
        timeSpent: timeSpent || 0,
        status: "completed"
      });

      console.log(`[Session Completed] ID: ${req.params.id}, Time: ${timeSpent}s`);

      res.json(updated);
    } catch (error) {
      console.error("Error completing session:", error);
      res.status(500).json({ error: "Failed to complete session" });
    }
  });

  app.post("/api/sessions/:id/generate-quiz", async (req, res) => {
    try {
      const { force } = req.body || {};
      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      const existing = await storage.getQuizBySession(session.id);
      if (existing && !force) {
        console.log(`[Quiz Cache Hit] Returning existing quiz for session ${session.id}`);
        return res.json(existing);
      }

      console.log(`[Generating Quiz] Topic: ${session.topicTitle}, Mode: ${session.learningMode}${force ? ' (Force Regenerate)' : ''}`);

      const apiKey = getApiKeyFromRequest(req);
      const questions = await generateQuiz(session.topicTitle, session.learningMode as "visual" | "explainer", 5, apiKey);

      const quiz = await storage.createQuiz({
        sessionId: session.id,
        questions
      });

      console.log(`[Quiz Generated] ID: ${quiz.id}, Questions: ${questions.length}`);

      res.json(quiz);
    } catch (error: any) {
      console.error("[Quiz Generation Error]", error);
      res.status(500).json({ 
        error: "Failed to generate quiz", 
        details: error.message || "Unknown error",
        hint: "Check GEMINI_API_KEY is set correctly"
      });
    }
  });

  app.post("/api/sessions/:id/generate-flashcards", async (req, res) => {
    try {
      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      const existing = await storage.getFlashcardsBySession(session.id);
      if (existing) {
        console.log(`[Flashcard Cache Hit] Returning existing flashcards for session ${session.id}`);
        return res.json(existing);
      }

      console.log(`[Generating Flashcards] Topic: ${session.topicTitle}`);

      const apiKey = getApiKeyFromRequest(req);
      const cards = await generateFlashcards(session.topicTitle, 4, apiKey);

      const flashcards = await storage.createFlashcards({
        sessionId: session.id,
        cards
      });

      console.log(`[Flashcards Generated] ID: ${flashcards.id}, Cards: ${cards.length}`);

      res.json(flashcards);
    } catch (error: any) {
      console.error("[Flashcard Generation Error]", error);
      res.status(500).json({ 
        error: "Failed to generate flashcards", 
        details: error.message || "Unknown error",
        hint: "Check GEMINI_API_KEY is set correctly"
      });
    }
  });

  app.post("/api/sessions/:id/generate-visualization", async (req, res) => {
    try {
      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      if (session.generatedVisualization) {
        console.log(`[Visualization Cache Hit] Returning existing visualization for session ${session.id}`);
        return res.json(session.generatedVisualization);
      }

      console.log(`[Generating Visualization] Topic: ${session.topicTitle}`);

      const apiKey = getApiKeyFromRequest(req);
      const visualizationData = await generateVisualization(session.topicTitle, apiKey);

      const generatedViz: GeneratedVisualization = {
        code: visualizationData.code,
        language: visualizationData.language,
        instructions: visualizationData.instructions,
        generatedAt: Date.now()
      };

      await storage.updateSession(session.id, {
        generatedVisualization: generatedViz
      });

      await storage.logInteraction(session.id, {
        event: "code_rendered",
        timestamp: Date.now(),
        metadata: { language: visualizationData.language }
      });

      console.log(`[Visualization Generated] Session: ${session.id}, Code length: ${visualizationData.code.length} chars`);

      res.json(generatedViz);
    } catch (error: any) {
      console.error("[Visualization Generation Error]", error);
      res.status(500).json({ 
        error: "Failed to generate visualization", 
        details: error.message || "Unknown error",
        hint: "Check GEMINI_API_KEY is set correctly and using gemini-2.5-pro"
      });
    }
  });

  app.post("/api/sessions/:id/chat", async (req, res) => {
    try {
      const { message } = req.body;

      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      const chatHistory = Array.isArray(session.chatHistory) 
        ? (session.chatHistory as ChatMessage[])
        : [];

      console.log(`[Chat Request] Session: ${session.id}, Message: ${message.substring(0, 50)}...`);

      const apiKey = getApiKeyFromRequest(req);
      const aiResponse = await chatWithAI(session.topicTitle, message, chatHistory, apiKey);

      const userMessage: ChatMessage = {
        role: "user",
        content: message,
        timestamp: Date.now()
      };

      const assistantMessage: ChatMessage = {
        role: "assistant",
        content: aiResponse,
        timestamp: Date.now()
      };

      const updatedHistory = [...chatHistory, userMessage, assistantMessage];

      console.log(`[Chat Update] Session: ${session.id}, Updating chat history with ${updatedHistory.length} messages`);
      
      await storage.updateSession(session.id, {
        chatHistory: updatedHistory
      });
      
      console.log(`[Chat Update] Session: ${session.id}, Chat history updated successfully`);

      await storage.logInteraction(session.id, {
        event: "chat_message_sent",
        timestamp: Date.now(),
        metadata: { messageLength: message.length }
      });

      await storage.logInteraction(session.id, {
        event: "chat_message_received",
        timestamp: Date.now(),
        metadata: { responseLength: aiResponse.length }
      });

      console.log(`[Chat Response] Session: ${session.id}, Response length: ${aiResponse.length} chars`);

      res.json({ 
        message: assistantMessage,
        history: updatedHistory
      });
    } catch (error: any) {
      console.error("[Chat Error]", error);
      res.status(500).json({ 
        error: "Failed to get AI response", 
        details: error.message || "Unknown error",
        hint: "Check GEMINI_API_KEY is set correctly"
      });
    }
  });

  app.post("/api/sessions/:id/explainer-chat", async (req, res) => {
    try {
      const { message, history } = req.body as { message: string; history: ChatMessage[] };

      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      const chatHistory = Array.isArray(history) ? history : [];

      console.log(`[Explainer Chat] Session: ${session.id}, Message: ${message.substring(0, 50)}...`);

      const apiKey = getApiKeyFromRequest(req);
      const aiResponse = await chatWithAI(session.topicTitle, message, chatHistory, apiKey);

      console.log(`[Explainer Response] Session: ${session.id}, Response length: ${aiResponse.length} chars`);

      res.json({ response: aiResponse });
    } catch (error: any) {
      console.error("[Explainer Chat Error]", error);
      res.status(500).json({ 
        error: "Failed to get AI response", 
        details: error.message || "Unknown error",
        hint: "Check GEMINI_API_KEY is set correctly"
      });
    }
  });

  app.get("/api/quizzes/:id", async (req, res) => {
    try {
      const quiz = await storage.getQuiz(req.params.id);
      if (!quiz) {
        return res.status(404).json({ error: "Quiz not found" });
      }
      res.json(quiz);
    } catch (error) {
      console.error("Error fetching quiz:", error);
      res.status(500).json({ error: "Failed to fetch quiz" });
    }
  });

  app.delete("/api/sessions/:id/quiz", async (req, res) => {
    try {
      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      console.log(`[Quiz Invalidation] Session: ${session.id}, preparing for new quiz generation`);
      
      res.json({ success: true, message: "Quiz invalidated, will generate new quiz on next request" });
    } catch (error: any) {
      console.error("[Quiz Invalidation Error]", error);
      res.status(500).json({ 
        error: "Failed to invalidate quiz", 
        details: error.message || "Unknown error"
      });
    }
  });

  app.post("/api/quizzes/:id/submit", async (req, res) => {
    try {
      const { answers, sessionTime, quizTime } = req.body as { 
        answers: QuizAnswer[]; 
        sessionTime: number;
        quizTime: number;
      };

      if (!answers || !Array.isArray(answers)) {
        return res.status(400).json({ error: "Invalid answers format" });
      }

      const quiz = await storage.getQuiz(req.params.id);
      if (!quiz) {
        return res.status(404).json({ error: "Quiz not found" });
      }

      const correctCount = answers.filter(a => a.isCorrect).length;
      const accuracyScore = Math.round((correctCount / answers.length) * 100);
      
      const totalConfidence = answers.reduce((sum, a) => sum + a.confidence, 0);
      const confidenceScore = Math.round(totalConfidence / answers.length);
      
      const avgTimePerQuestion = quizTime / answers.length / 1000;
      const expectedTimePerQuestion = 30;
      const speedScore = Math.min(100, Math.round((expectedTimePerQuestion / avgTimePerQuestion) * 100));
      
      const masteryScore = Math.round(
        (accuracyScore * 0.6) + (confidenceScore * 0.2) + (speedScore * 0.2)
      );
      
      const { level: masteryLevel, recommendation } = calculateMasteryLevel(masteryScore);

      const attempt = await storage.createQuizAttempt({
        quizId: quiz.id,
        sessionId: quiz.sessionId,
        answers,
        score: masteryScore,
        masteryLevel,
        sessionTime: sessionTime || 0,
        quizTime: quizTime || 0,
        accuracyScore,
        confidenceScore,
        speedScore
      });

      const session = await storage.getSession(quiz.sessionId);
      if (session) {
        const profile = await storage.getStudentProfile(session.userId);
        if (profile) {
          const topicsCompleted = Array.isArray(profile.topicsCompleted) 
            ? profile.topicsCompleted as string[]
            : [];
          const weakAreas = Array.isArray(profile.weakAreas) 
            ? profile.weakAreas as { topic: string; score: number }[]
            : [];

          const updates: any = {};

          if (masteryScore >= 60 && !topicsCompleted.includes(session.topicTitle)) {
            updates.topicsCompleted = [...topicsCompleted, session.topicTitle];
          }

          if (masteryScore < 70) {
            const existingWeakAreaIndex = weakAreas.findIndex(w => w.topic === session.topicTitle);
            if (existingWeakAreaIndex >= 0) {
              weakAreas[existingWeakAreaIndex].score = masteryScore;
            } else {
              weakAreas.push({ topic: session.topicTitle, score: masteryScore });
            }
            updates.weakAreas = weakAreas;
          }

          const completedCount = topicsCompleted.length + (updates.topicsCompleted ? 1 : 0);
          const averageMastery = completedCount > 0 
            ? Math.round(((profile.overallMastery * (completedCount - 1)) + masteryScore) / completedCount)
            : masteryScore;
          updates.overallMastery = averageMastery;

          if (session.learningMode) {
            updates.preferredLearningMode = session.learningMode;
          }

          await storage.updateStudentProfile(session.userId, updates);

          console.log(`[Profile Updated] User: ${session.userId}, Mastery: ${averageMastery}%`);
        }
      }

      console.log(`[Quiz Submitted] ID: ${attempt.id}, Mastery: ${masteryScore}%, Level: ${masteryLevel}`);

      res.json({
        attempt,
        score: masteryScore,
        accuracyScore,
        confidenceScore,
        speedScore,
        masteryLevel,
        recommendation,
        correctCount,
        totalQuestions: answers.length,
        sessionTime,
        quizTime,
        questions: quiz.questions
      });
    } catch (error) {
      console.error("Error submitting quiz:", error);
      res.status(500).json({ error: "Failed to submit quiz" });
    }
  });

  app.get("/api/flashcards/:sessionId", async (req, res) => {
    try {
      const flashcards = await storage.getFlashcardsBySession(req.params.sessionId);
      if (!flashcards) {
        return res.status(404).json({ error: "Flashcards not found" });
      }
      res.json(flashcards);
    } catch (error) {
      console.error("Error fetching flashcards:", error);
      res.status(500).json({ error: "Failed to fetch flashcards" });
    }
  });

  app.get("/api/profiles/:userId", async (req, res) => {
    try {
      let profile = await storage.getStudentProfile(req.params.userId);
      if (!profile) {
        profile = await storage.createStudentProfile({ userId: req.params.userId });
      }
      res.json(profile);
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  app.patch("/api/profiles/:userId", async (req, res) => {
    try {
      const updates = req.body;
      const updated = await storage.updateStudentProfile(req.params.userId, updates);
      console.log(`[Profile Updated] User: ${req.params.userId}, Updates:`, Object.keys(updates));
      res.json(updated);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  app.get("/api/profiles/:userId/history", async (req, res) => {
    try {
      const sessions = await storage.getUserSessions(req.params.userId);
      const history = await Promise.all(
        sessions.map(async (session) => {
          const attempt = await storage.getQuizAttemptBySession(session.id);
          return {
            session,
            attempt
          };
        })
      );
      res.json(history);
    } catch (error) {
      console.error("Error fetching history:", error);
      res.status(500).json({ error: "Failed to fetch history" });
    }
  });

  app.post("/api/sessions/:id/recommend", async (req, res) => {
    try {
      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      const attempt = await storage.getQuizAttemptBySession(session.id);
      if (!attempt) {
        return res.status(404).json({ error: "No quiz attempt found" });
      }

      const { recommendation } = calculateMasteryLevel(attempt.score);

      const suggestedTopics = [
        "Binary Search",
        "Merge Sort",
        "Quick Sort",
        "Hash Tables",
        "Binary Trees"
      ];

      const nextTopic = suggestedTopics.find(t => t !== session.topicTitle) || suggestedTopics[0];

      const result = {
        masteryLevel: attempt.masteryLevel,
        score: attempt.score,
        recommendation,
        nextAction: attempt.score >= 80 ? "next_topic" : attempt.score >= 60 ? "reinforce" : "relearn",
        suggestedTopic: attempt.score >= 80 ? nextTopic : session.topicTitle,
        alternateMode: attempt.score < 60 && session.learningMode === "visual" ? "explainer" : "visual"
      };

      console.log(`[Recommendation Generated] Session: ${session.id}, Action: ${result.nextAction}`);

      res.json(result);
    } catch (error) {
      console.error("Error generating recommendation:", error);
      res.status(500).json({ error: "Failed to generate recommendation" });
    }
  });

  app.post("/api/collections", upload.single("lessonPdf"), async (req, res) => {
    try {
      const { userId, topicTitle, mode } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "Missing userId" });
      }

      let content = "";
      let fileName = "";

      if (mode === "pdf" && req.file) {
        if (!validatePDFType(req.file.mimetype)) {
          return res.status(400).json({ error: "Invalid file type. Only PDF files are allowed." });
        }
        if (!validatePDFSize(req.file.buffer)) {
          return res.status(400).json({ error: "File too large. Maximum size is 10MB." });
        }

        fileName = req.file.originalname;
        content = await extractTextFromPDF(req.file.buffer);
        
        if (!content || content.trim().length < 100) {
          return res.status(400).json({ error: "Could not extract sufficient text from PDF" });
        }
      } else if (mode === "topic" && topicTitle) {
        fileName = `${topicTitle}.txt`;
        content = topicTitle;
      } else {
        return res.status(400).json({ error: "Must provide either PDF file or topic title" });
      }

      const apiKey = getApiKeyFromRequest(req);
      const lessonPlan = await analyzePDFAndCreateLessonPlan(content, userId, apiKey);

      const collection = await storage.createCollection({
        userId,
        title: lessonPlan.collectionTitle,
        description: lessonPlan.description,
        fileName,
        fileContent: content,
        totalLessons: lessonPlan.lessons.length,
        estimatedDuration: lessonPlan.estimatedDuration,
        difficulty: lessonPlan.difficulty
      });

      const lessonsToInsert = lessonPlan.lessons.map((lesson, index) => ({
        collectionId: collection.id,
        lessonNumber: index + 1,
        title: lesson.title,
        content: lesson.content,
        objectives: lesson.objectives,
        estimatedDuration: lesson.estimatedDuration,
        difficulty: lesson.difficulty,
        prerequisites: lesson.prerequisites
      }));

      const createdLessons = await storage.createLessons(lessonsToInsert);

      console.log(`[Collection Created] ID: ${collection.id}, Title: ${collection.title}, Lessons: ${createdLessons.length}`);

      res.json({
        collection,
        lessons: createdLessons
      });
    } catch (error) {
      console.error("Error creating collection:", error);
      res.status(500).json({ error: "Failed to create collection" });
    }
  });

  app.get("/api/collections/:id", async (req, res) => {
    try {
      const collection = await storage.getCollection(req.params.id);
      if (!collection) {
        return res.status(404).json({ error: "Collection not found" });
      }

      const lessons = await storage.getCollectionLessons(collection.id);
      
      const userId = req.query.userId as string;
      let progress: any[] = [];
      if (userId) {
        progress = await storage.getCollectionProgress(userId, collection.id);
      }

      res.json({
        collection,
        lessons,
        progress
      });
    } catch (error) {
      console.error("Error fetching collection:", error);
      res.status(500).json({ error: "Failed to fetch collection" });
    }
  });

  app.get("/api/users/:userId/collections", async (req, res) => {
    try {
      const collections = await storage.getUserCollections(req.params.userId);
      console.log(`[Get User Collections] User: ${req.params.userId}, Found: ${collections.length} collections`);
      res.json(collections);
    } catch (error) {
      console.error("Error fetching user collections:", error);
      res.status(500).json({ error: "Failed to fetch collections" });
    }
  });

  app.post("/api/lessons/:lessonId/start", async (req, res) => {
    try {
      const { userId, collectionId } = req.body;
      const lessonId = req.params.lessonId;

      if (!userId || !collectionId) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const lesson = await storage.getLesson(lessonId);
      if (!lesson) {
        return res.status(404).json({ error: "Lesson not found" });
      }

      const session = await storage.createSession({
        userId,
        topicTitle: lesson.title,
        learningMode: "explainer",
        collectionId,
        lessonId,
        timeSpent: 0
      });

      const progress = await storage.upsertLessonProgress({
        userId,
        collectionId,
        lessonId,
        currentSessionId: session.id
      });

      console.log(`[Lesson Started] ID: ${lessonId}, Session: ${session.id}, Title: ${lesson.title}`);

      res.json({
        session,
        lesson,
        progress
      });
    } catch (error) {
      console.error("Error starting lesson:", error);
      res.status(500).json({ error: "Failed to start lesson" });
    }
  });

  app.put("/api/lessons/:lessonId/complete", async (req, res) => {
    try {
      const { userId, sessionId, timeSpent, comprehensionScore } = req.body;
      const lessonId = req.params.lessonId;

      console.log(`[Lesson Complete Request] User: ${userId}, Lesson: ${lessonId}, Session: ${sessionId}`);

      if (!userId || !sessionId) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      await storage.updateSession(sessionId, {
        completedAt: new Date(),
        timeSpent: timeSpent || 0,
        status: "completed"
      });
      console.log(`[Session Updated] ID: ${sessionId}, Status: completed`);

      const progress = await storage.getLessonProgress(userId, lessonId);
      if (progress) {
        console.log(`[Found Progress] ID: ${progress.id}, Current Status: ${progress.status}`);
        await storage.updateLessonProgress(progress.id, {
          status: "completed",
          completedAt: new Date(),
          timeSpent: (progress.timeSpent || 0) + (timeSpent || 0),
          attemptsCount: progress.attemptsCount + 1,
          comprehensionScore: comprehensionScore || progress.comprehensionScore
        });
        console.log(`[Progress Updated] ID: ${progress.id}, New Status: completed`);
      } else {
        console.error(`[ERROR] No progress found for User: ${userId}, Lesson: ${lessonId}`);
      }

      console.log(`[Lesson Completed] ID: ${lessonId}, Session: ${sessionId}, Time: ${timeSpent}s`);

      res.json({ success: true });
    } catch (error) {
      console.error("Error completing lesson:", error);
      res.status(500).json({ error: "Failed to complete lesson" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
