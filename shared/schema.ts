import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const topics = pgTable("topics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  difficulty: text("difficulty").notNull(),
  estimatedDuration: integer("estimated_duration").notNull(),
});

export const learningSessions = pgTable("learning_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  topicId: varchar("topic_id"),
  topicTitle: text("topic_title").notNull(),
  learningMode: text("learning_mode").notNull(),
  collectionId: varchar("collection_id"),
  lessonId: varchar("lesson_id"),
  startedAt: timestamp("started_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
  timeSpent: integer("time_spent").notNull().default(0),
  interactionLogs: jsonb("interaction_logs").notNull().default([]),
  generatedVisualization: jsonb("generated_visualization"),
  chatHistory: jsonb("chat_history").notNull().default([]),
  status: text("status").notNull().default("in_progress"),
});

export const quizzes = pgTable("quizzes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull(),
  lessonId: varchar("lesson_id"),
  questions: jsonb("questions").notNull(),
  generatedAt: timestamp("generated_at").notNull().defaultNow(),
});

export const quizAttempts = pgTable("quiz_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  quizId: varchar("quiz_id").notNull(),
  sessionId: varchar("session_id").notNull(),
  answers: jsonb("answers").notNull(),
  score: integer("score").notNull(),
  masteryLevel: text("mastery_level").notNull(),
  sessionTime: integer("session_time").notNull().default(0),
  quizTime: integer("quiz_time").notNull().default(0),
  accuracyScore: integer("accuracy_score").notNull().default(0),
  confidenceScore: integer("confidence_score").notNull().default(0),
  speedScore: integer("speed_score").notNull().default(100),
  completedAt: timestamp("completed_at").notNull().defaultNow(),
});

export const flashcards = pgTable("flashcards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull(),
  lessonId: varchar("lesson_id"),
  cards: jsonb("cards").notNull(),
  generatedAt: timestamp("generated_at").notNull().defaultNow(),
});

export const studentProfiles = pgTable("student_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique(),
  overallMastery: integer("overall_mastery").notNull().default(0),
  streak: integer("streak").notNull().default(0),
  preferredLearningMode: text("preferred_learning_mode"),
  topicsCompleted: jsonb("topics_completed").notNull().default([]),
  weakAreas: jsonb("weak_areas").notNull().default([]),
  lastActiveAt: timestamp("last_active_at").notNull().defaultNow(),
});

export const collections = pgTable("collections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  fileName: text("file_name").notNull(),
  fileContent: text("file_content").notNull(),
  totalLessons: integer("total_lessons").notNull(),
  estimatedDuration: integer("estimated_duration"),
  difficulty: text("difficulty"),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const lessons = pgTable("lessons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  collectionId: varchar("collection_id").notNull(),
  lessonNumber: integer("lesson_number").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  objectives: jsonb("objectives").notNull().default([]),
  estimatedDuration: integer("estimated_duration"),
  difficulty: text("difficulty"),
  prerequisites: jsonb("prerequisites").notNull().default([]),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const userLessonProgress = pgTable("user_lesson_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  collectionId: varchar("collection_id").notNull(),
  lessonId: varchar("lesson_id").notNull(),
  status: text("status").notNull().default("not_started"),
  currentSessionId: varchar("current_session_id"),
  completedAt: timestamp("completed_at"),
  timeSpent: integer("time_spent").notNull().default(0),
  attemptsCount: integer("attempts_count").notNull().default(0),
  comprehensionScore: integer("comprehension_score"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const interactionEvents = pgTable("interaction_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  sessionId: varchar("session_id").notNull(),
  lessonId: varchar("lesson_id"),
  eventType: text("event_type").notNull(),
  eventData: jsonb("event_data").notNull().default({}),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const performanceMetrics = pgTable("performance_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  lessonId: varchar("lesson_id").notNull(),
  avgTimePerQuestion: integer("avg_time_per_question"),
  quizSuccessRate: integer("quiz_success_rate"),
  chatEngagement: integer("chat_engagement"),
  comprehensionLevel: text("comprehension_level"),
  adaptiveRecommendation: text("adaptive_recommendation"),
  shouldDeepen: integer("should_deepen").notNull().default(0),
  needsReview: integer("needs_review").notNull().default(0),
  calculatedAt: timestamp("calculated_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertTopicSchema = createInsertSchema(topics).omit({ id: true });

export const insertLearningSessionSchema = createInsertSchema(learningSessions).omit({ 
  id: true, 
  startedAt: true,
  completedAt: true,
  interactionLogs: true,
  status: true
});

export const insertQuizSchema = createInsertSchema(quizzes).omit({ id: true, generatedAt: true });

export const insertQuizAttemptSchema = createInsertSchema(quizAttempts).omit({ 
  id: true, 
  completedAt: true 
});

export const insertFlashcardSchema = createInsertSchema(flashcards).omit({ id: true, generatedAt: true });

export const insertStudentProfileSchema = createInsertSchema(studentProfiles).omit({ 
  id: true,
  overallMastery: true,
  streak: true,
  topicsCompleted: true,
  weakAreas: true,
  lastActiveAt: true
});

export const insertCollectionSchema = createInsertSchema(collections).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  status: true
});

export const insertLessonSchema = createInsertSchema(lessons).omit({
  id: true,
  createdAt: true,
  status: true
});

export const insertUserLessonProgressSchema = createInsertSchema(userLessonProgress).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  status: true,
  timeSpent: true,
  attemptsCount: true
});

export const insertInteractionEventSchema = createInsertSchema(interactionEvents).omit({
  id: true,
  timestamp: true
});

export const insertPerformanceMetricsSchema = createInsertSchema(performanceMetrics).omit({
  id: true,
  calculatedAt: true,
  shouldDeepen: true,
  needsReview: true
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertTopic = z.infer<typeof insertTopicSchema>;
export type Topic = typeof topics.$inferSelect;

export type InsertLearningSession = z.infer<typeof insertLearningSessionSchema>;
export type LearningSession = typeof learningSessions.$inferSelect;

export type InsertQuiz = z.infer<typeof insertQuizSchema>;
export type Quiz = typeof quizzes.$inferSelect;

export type InsertQuizAttempt = z.infer<typeof insertQuizAttemptSchema>;
export type QuizAttempt = typeof quizAttempts.$inferSelect;

export type InsertFlashcard = z.infer<typeof insertFlashcardSchema>;
export type Flashcard = typeof flashcards.$inferSelect;

export type InsertStudentProfile = z.infer<typeof insertStudentProfileSchema>;
export type StudentProfile = typeof studentProfiles.$inferSelect;

export type InsertCollection = z.infer<typeof insertCollectionSchema>;
export type Collection = typeof collections.$inferSelect;

export type InsertLesson = z.infer<typeof insertLessonSchema>;
export type Lesson = typeof lessons.$inferSelect;

export type InsertUserLessonProgress = z.infer<typeof insertUserLessonProgressSchema>;
export type UserLessonProgress = typeof userLessonProgress.$inferSelect;

export type InsertInteractionEvent = z.infer<typeof insertInteractionEventSchema>;
export type InteractionEvent = typeof interactionEvents.$inferSelect;

export type InsertPerformanceMetrics = z.infer<typeof insertPerformanceMetricsSchema>;
export type PerformanceMetrics = typeof performanceMetrics.$inferSelect;

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation?: string;
}

export interface FlashcardItem {
  question: string;
  answer: string;
}

export interface InteractionLog {
  event: "pause" | "replay" | "scroll" | "step_forward" | "speed_change" | "code_rendered" | "chat_message_sent" | "chat_message_received";
  timestamp: number;
  metadata?: Record<string, any>;
}

export interface GeneratedVisualization {
  code: string;
  language: "html" | "javascript" | "python";
  instructions?: string;
  generatedAt: number;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface QuizAnswer {
  questionId: string;
  selectedAnswer: string;
  isCorrect: boolean;
  timeSpent: number;
  confidence: number;
}
