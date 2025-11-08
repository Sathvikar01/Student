// DON'T DELETE THIS COMMENT
// Following blueprint:javascript_database integration

import { eq, desc } from "drizzle-orm";
import { db } from "./db";
import {
  users,
  topics,
  learningSessions,
  quizzes,
  quizAttempts,
  flashcards,
  studentProfiles,
  type User,
  type InsertUser,
  type Topic,
  type InsertTopic,
  type LearningSession,
  type InsertLearningSession,
  type Quiz,
  type InsertQuiz,
  type QuizAttempt,
  type InsertQuizAttempt,
  type Flashcard,
  type InsertFlashcard,
  type StudentProfile,
  type InsertStudentProfile,
  type InteractionLog
} from "@shared/schema";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getTopic(id: string): Promise<Topic | undefined>;
  getAllTopics(): Promise<Topic[]>;
  createTopic(topic: InsertTopic): Promise<Topic>;
  
  createSession(session: InsertLearningSession): Promise<LearningSession>;
  getSession(id: string): Promise<LearningSession | undefined>;
  updateSession(id: string, updates: Partial<LearningSession>): Promise<LearningSession>;
  deleteSession(id: string): Promise<void>;
  logInteraction(sessionId: string, log: InteractionLog): Promise<void>;
  getUserSessions(userId: string): Promise<LearningSession[]>;
  
  createQuiz(quiz: InsertQuiz): Promise<Quiz>;
  getQuiz(id: string): Promise<Quiz | undefined>;
  getQuizBySession(sessionId: string): Promise<Quiz | undefined>;
  
  createQuizAttempt(attempt: InsertQuizAttempt): Promise<QuizAttempt>;
  getQuizAttempt(id: string): Promise<QuizAttempt | undefined>;
  getQuizAttemptBySession(sessionId: string): Promise<QuizAttempt | undefined>;
  
  createFlashcards(flashcards: InsertFlashcard): Promise<Flashcard>;
  getFlashcardsBySession(sessionId: string): Promise<Flashcard | undefined>;
  
  getStudentProfile(userId: string): Promise<StudentProfile | undefined>;
  createStudentProfile(profile: InsertStudentProfile): Promise<StudentProfile>;
  updateStudentProfile(userId: string, updates: Partial<StudentProfile>): Promise<StudentProfile>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getTopic(id: string): Promise<Topic | undefined> {
    const [topic] = await db.select().from(topics).where(eq(topics.id, id));
    return topic || undefined;
  }

  async getAllTopics(): Promise<Topic[]> {
    return await db.select().from(topics);
  }

  async createTopic(insertTopic: InsertTopic): Promise<Topic> {
    const [topic] = await db.insert(topics).values(insertTopic).returning();
    return topic;
  }

  async createSession(insertSession: InsertLearningSession): Promise<LearningSession> {
    const [session] = await db.insert(learningSessions).values(insertSession).returning();
    return session;
  }

  async getSession(id: string): Promise<LearningSession | undefined> {
    const [session] = await db.select().from(learningSessions).where(eq(learningSessions.id, id));
    return session || undefined;
  }

  async updateSession(id: string, updates: Partial<LearningSession>): Promise<LearningSession> {
    const [updated] = await db
      .update(learningSessions)
      .set(updates)
      .where(eq(learningSessions.id, id))
      .returning();
    
    if (!updated) {
      throw new Error(`Session ${id} not found`);
    }
    return updated;
  }

  async deleteSession(id: string): Promise<void> {
    // Delete related data first to prevent orphaned records
    await db.delete(quizAttempts).where(eq(quizAttempts.sessionId, id));
    await db.delete(quizzes).where(eq(quizzes.sessionId, id));
    await db.delete(flashcards).where(eq(flashcards.sessionId, id));
    
    // Finally delete the session
    await db.delete(learningSessions).where(eq(learningSessions.id, id));
  }

  async logInteraction(sessionId: string, log: InteractionLog): Promise<void> {
    const session = await this.getSession(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }
    
    const logs = Array.isArray(session.interactionLogs) ? session.interactionLogs : [];
    logs.push(log);
    
    await db
      .update(learningSessions)
      .set({ interactionLogs: logs })
      .where(eq(learningSessions.id, sessionId));
  }

  async getUserSessions(userId: string): Promise<LearningSession[]> {
    return await db
      .select()
      .from(learningSessions)
      .where(eq(learningSessions.userId, userId))
      .orderBy(desc(learningSessions.startedAt));
  }

  async createQuiz(insertQuiz: InsertQuiz): Promise<Quiz> {
    const [quiz] = await db.insert(quizzes).values(insertQuiz).returning();
    return quiz;
  }

  async getQuiz(id: string): Promise<Quiz | undefined> {
    const [quiz] = await db.select().from(quizzes).where(eq(quizzes.id, id));
    return quiz || undefined;
  }

  async getQuizBySession(sessionId: string): Promise<Quiz | undefined> {
    const [quiz] = await db
      .select()
      .from(quizzes)
      .where(eq(quizzes.sessionId, sessionId));
    return quiz || undefined;
  }

  async createQuizAttempt(insertAttempt: InsertQuizAttempt): Promise<QuizAttempt> {
    const [attempt] = await db.insert(quizAttempts).values(insertAttempt).returning();
    return attempt;
  }

  async getQuizAttempt(id: string): Promise<QuizAttempt | undefined> {
    const [attempt] = await db.select().from(quizAttempts).where(eq(quizAttempts.id, id));
    return attempt || undefined;
  }

  async getQuizAttemptBySession(sessionId: string): Promise<QuizAttempt | undefined> {
    const [attempt] = await db
      .select()
      .from(quizAttempts)
      .where(eq(quizAttempts.sessionId, sessionId));
    return attempt || undefined;
  }

  async createFlashcards(insertFlashcards: InsertFlashcard): Promise<Flashcard> {
    const [flashcard] = await db.insert(flashcards).values(insertFlashcards).returning();
    return flashcard;
  }

  async getFlashcardsBySession(sessionId: string): Promise<Flashcard | undefined> {
    const [flashcard] = await db
      .select()
      .from(flashcards)
      .where(eq(flashcards.sessionId, sessionId));
    return flashcard || undefined;
  }

  async getStudentProfile(userId: string): Promise<StudentProfile | undefined> {
    const [profile] = await db
      .select()
      .from(studentProfiles)
      .where(eq(studentProfiles.userId, userId));
    return profile || undefined;
  }

  async createStudentProfile(insertProfile: InsertStudentProfile): Promise<StudentProfile> {
    const [profile] = await db.insert(studentProfiles).values(insertProfile).returning();
    return profile;
  }

  async updateStudentProfile(userId: string, updates: Partial<StudentProfile>): Promise<StudentProfile> {
    const [updated] = await db
      .update(studentProfiles)
      .set({ ...updates, lastActiveAt: new Date() })
      .where(eq(studentProfiles.userId, userId))
      .returning();
    
    if (!updated) {
      throw new Error(`Profile for user ${userId} not found`);
    }
    return updated;
  }
}

export const storage = new DatabaseStorage();
