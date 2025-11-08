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
  startedAt: timestamp("started_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
  timeSpent: integer("time_spent").notNull().default(0),
  interactionLogs: jsonb("interaction_logs").notNull().default([]),
  generatedVisualization: jsonb("generated_visualization"),
  chatHistory: jsonb("chat_history").notNull().default([]),
  uploadedDocument: jsonb("uploaded_document"),
  status: text("status").notNull().default("in_progress"),
});

export const quizzes = pgTable("quizzes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull(),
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

export interface UploadedDocument {
  fileName: string;
  fileSize: number;
  uploadedAt: number;
  extractedText: string;
  pageCount?: number;
}
