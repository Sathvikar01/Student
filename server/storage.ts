import { randomUUID } from "crypto";
import type {
  User,
  InsertUser,
  Topic,
  InsertTopic,
  LearningSession,
  InsertLearningSession,
  Quiz,
  InsertQuiz,
  QuizAttempt,
  InsertQuizAttempt,
  Flashcard,
  InsertFlashcard,
  StudentProfile,
  InsertStudentProfile,
  InteractionLog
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

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private topics: Map<string, Topic>;
  private sessions: Map<string, LearningSession>;
  private quizzes: Map<string, Quiz>;
  private quizAttempts: Map<string, QuizAttempt>;
  private flashcards: Map<string, Flashcard>;
  private studentProfiles: Map<string, StudentProfile>;

  constructor() {
    this.users = new Map();
    this.topics = new Map();
    this.sessions = new Map();
    this.quizzes = new Map();
    this.quizAttempts = new Map();
    this.flashcards = new Map();
    this.studentProfiles = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getTopic(id: string): Promise<Topic | undefined> {
    return this.topics.get(id);
  }

  async getAllTopics(): Promise<Topic[]> {
    return Array.from(this.topics.values());
  }

  async createTopic(insertTopic: InsertTopic): Promise<Topic> {
    const id = randomUUID();
    const topic: Topic = { ...insertTopic, id };
    this.topics.set(id, topic);
    return topic;
  }

  async createSession(insertSession: InsertLearningSession): Promise<LearningSession> {
    const id = randomUUID();
    const session: LearningSession = {
      ...insertSession,
      id,
      topicId: insertSession.topicId ?? null,
      startedAt: new Date(),
      completedAt: null,
      timeSpent: 0,
      interactionLogs: [],
      status: "in_progress"
    };
    this.sessions.set(id, session);
    return session;
  }

  async getSession(id: string): Promise<LearningSession | undefined> {
    return this.sessions.get(id);
  }

  async updateSession(id: string, updates: Partial<LearningSession>): Promise<LearningSession> {
    const session = this.sessions.get(id);
    if (!session) {
      throw new Error(`Session ${id} not found`);
    }
    const updated = { ...session, ...updates };
    this.sessions.set(id, updated);
    return updated;
  }

  async logInteraction(sessionId: string, log: InteractionLog): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }
    const logs = Array.isArray(session.interactionLogs) ? session.interactionLogs : [];
    logs.push(log);
    await this.updateSession(sessionId, { interactionLogs: logs });
  }

  async getUserSessions(userId: string): Promise<LearningSession[]> {
    return Array.from(this.sessions.values()).filter(s => s.userId === userId);
  }

  async createQuiz(insertQuiz: InsertQuiz): Promise<Quiz> {
    const id = randomUUID();
    const quiz: Quiz = {
      ...insertQuiz,
      id,
      generatedAt: new Date()
    };
    this.quizzes.set(id, quiz);
    return quiz;
  }

  async getQuiz(id: string): Promise<Quiz | undefined> {
    return this.quizzes.get(id);
  }

  async getQuizBySession(sessionId: string): Promise<Quiz | undefined> {
    return Array.from(this.quizzes.values()).find(q => q.sessionId === sessionId);
  }

  async createQuizAttempt(insertAttempt: InsertQuizAttempt): Promise<QuizAttempt> {
    const id = randomUUID();
    const attempt: QuizAttempt = {
      ...insertAttempt,
      id,
      completedAt: new Date()
    };
    this.quizAttempts.set(id, attempt);
    return attempt;
  }

  async getQuizAttempt(id: string): Promise<QuizAttempt | undefined> {
    return this.quizAttempts.get(id);
  }

  async getQuizAttemptBySession(sessionId: string): Promise<QuizAttempt | undefined> {
    return Array.from(this.quizAttempts.values()).find(a => a.sessionId === sessionId);
  }

  async createFlashcards(insertFlashcards: InsertFlashcard): Promise<Flashcard> {
    const id = randomUUID();
    const flashcards: Flashcard = {
      ...insertFlashcards,
      id,
      generatedAt: new Date()
    };
    this.flashcards.set(id, flashcards);
    return flashcards;
  }

  async getFlashcardsBySession(sessionId: string): Promise<Flashcard | undefined> {
    return Array.from(this.flashcards.values()).find(f => f.sessionId === sessionId);
  }

  async getStudentProfile(userId: string): Promise<StudentProfile | undefined> {
    return Array.from(this.studentProfiles.values()).find(p => p.userId === userId);
  }

  async createStudentProfile(insertProfile: InsertStudentProfile): Promise<StudentProfile> {
    const id = randomUUID();
    const profile: StudentProfile = {
      ...insertProfile,
      id,
      preferredLearningMode: insertProfile.preferredLearningMode ?? null,
      overallMastery: 0,
      streak: 0,
      topicsCompleted: [],
      weakAreas: [],
      lastActiveAt: new Date()
    };
    this.studentProfiles.set(id, profile);
    return profile;
  }

  async updateStudentProfile(userId: string, updates: Partial<StudentProfile>): Promise<StudentProfile> {
    const profile = await this.getStudentProfile(userId);
    if (!profile) {
      throw new Error(`Profile for user ${userId} not found`);
    }
    const updated = { ...profile, ...updates, lastActiveAt: new Date() };
    this.studentProfiles.set(profile.id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
