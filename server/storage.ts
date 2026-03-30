import {
  users,
  therapists,
  appointments,
  moodEntries,
  chatSessions,
  chatMessages,
  articles,
  contactSubmissions,
  type User,
  type InsertUser,
  type Therapist,
  type InsertTherapist,
  type Appointment,
  type InsertAppointment,
  type MoodEntry,
  type InsertMoodEntry,
  type ChatSession,
  type InsertChatSession,
  type ChatMessage,
  type InsertChatMessage,
  type Article,
  type InsertArticle,
  type ContactSubmission,
  type InsertContactSubmission,
} from "@shared/schema";
import fs from "fs";
import csv from "csv-parser";
import { createObjectCsvWriter } from "csv-writer";

const filePath = "./server/appointments.csv";

export const saveAppointmentCSV = async (data: any) => {
  const csvWriter = createObjectCsvWriter({
    path: filePath,
    header: [
      { id: "id", title: "id" },
      { id: "name", title: "name" },
      { id: "email", title: "email" },
      { id: "date", title: "date" },
      { id: "time", title: "time" },
      { id: "therapist", title: "therapist" },
    ],
    append: true,
  });

  await csvWriter.writeRecords([
    {
      id: Date.now(),
      ...data,
    },
  ]);
};

export const getAppointmentsCSV = () => {
  return new Promise((resolve, reject) => {
    const results: any[] = [];

    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (data) => results.push(data))
      .on("end", () => resolve(results))
      .on("error", reject);
  });
};
export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Therapists
  getTherapists(): Promise<Therapist[]>;
  getTherapist(id: number): Promise<Therapist | undefined>;
  createTherapist(therapist: InsertTherapist): Promise<Therapist>;

  // Appointments
  getAppointments(userId?: number): Promise<Appointment[]>;
  getAppointment(id: number): Promise<Appointment | undefined>;
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  updateAppointment(
    id: number,
    appointment: Partial<Appointment>
  ): Promise<Appointment | undefined>;

  // Mood Entries
  getMoodEntries(userId?: number): Promise<MoodEntry[]>;
  getMoodEntry(id: number): Promise<MoodEntry | undefined>;
  createMoodEntry(entry: InsertMoodEntry): Promise<MoodEntry>;
  getMoodEntriesForDateRange(
    userId: number,
    startDate: string,
    endDate: string
  ): Promise<MoodEntry[]>;

  // Chat Sessions
  getChatSessions(userId?: number): Promise<ChatSession[]>;
  getChatSession(id: number): Promise<ChatSession | undefined>;
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  updateChatSession(
    id: number,
    session: Partial<ChatSession>
  ): Promise<ChatSession | undefined>;

  // Chat Messages
  getChatMessages(sessionId: number): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;

  // Articles
  getArticles(category?: string): Promise<Article[]>;
  getArticle(id: number): Promise<Article | undefined>;
  createArticle(article: InsertArticle): Promise<Article>;
  searchArticles(query: string): Promise<Article[]>;

  // Contact
  createContactSubmission(
    submission: InsertContactSubmission
  ): Promise<ContactSubmission>;
}

export class MemStorage implements IStorage {
  private users = new Map<number, User>();
  private therapists = new Map<number, Therapist>();
  private appointments = new Map<number, Appointment>();
  private moodEntries = new Map<number, MoodEntry>();
  private chatSessions = new Map<number, ChatSession>();
  private chatMessages = new Map<number, ChatMessage>();
  private articles = new Map<number, Article>();
  private contactSubmissions = new Map<number, ContactSubmission>();
  private currentId = 1;

  constructor() {
    this.seedData();
  }

  /* ================= USERS ================= */

async getUser(id: number) {
  return this.users.get(id);
}

async getUserByEmail(email: string) {
  return [...this.users.values()].find(u => u.email === email);
}

async createUser(user: InsertUser) {
  const newUser: User = {
    id: this.nextId(),
    createdAt: new Date().toISOString(),
    ...user
  };
  this.users.set(newUser.id, newUser);
  return newUser;
}


/* ================= THERAPISTS ================= */

async getTherapists() {
  return [...this.therapists.values()];
}

async getTherapist(id: number) {
  return this.therapists.get(id);
}

async createTherapist(therapist: InsertTherapist) {
  const newTherapist: Therapist = {
    id: this.nextId(),
    ...therapist
  };
  this.therapists.set(newTherapist.id, newTherapist);
  return newTherapist;
}


/* ================= APPOINTMENTS ================= */

async getAppointments(userId?: number) {
  const all = [...this.appointments.values()];
  return userId ? all.filter(a => a.userId === userId) : all;
}

async getAppointment(id: number) {
  return this.appointments.get(id);
}

async createAppointment(appointment: InsertAppointment) {
  const newAppointment: Appointment = {
    id: this.nextId(),
    status: "scheduled",
    createdAt: new Date().toISOString(),
    ...appointment
  };
  this.appointments.set(newAppointment.id, newAppointment);
  return newAppointment;
}

async updateAppointment(id: number, update: Partial<Appointment>) {
  const existing = this.appointments.get(id);
  if (!existing) return undefined;

  const updated = { ...existing, ...update };
  this.appointments.set(id, updated);
  return updated;
}


/* ================= MOOD ================= */

async getMoodEntries(userId?: number) {
  const all = [...this.moodEntries.values()];
  return userId ? all.filter(m => m.userId === userId) : all;
}

async getMoodEntry(id: number) {
  return this.moodEntries.get(id);
}

async createMoodEntry(entry: InsertMoodEntry) {
  const newEntry: MoodEntry = {
    id: this.nextId(),
    ...entry
  };
  this.moodEntries.set(newEntry.id, newEntry);
  return newEntry;
}

async getMoodEntriesForDateRange(
  userId: number,
  startDate: string,
  endDate: string
) {
  return [...this.moodEntries.values()].filter(m =>
    m.userId === userId &&
    m.date >= startDate &&
    m.date <= endDate
  );
}


/* ================= CHAT ================= */

async getChatSessions(userId?: number) {
  const all = [...this.chatSessions.values()];
  return userId ? all.filter(s => s.userId === userId) : all;
}

async getChatSession(id: number) {
  return this.chatSessions.get(id);
}

async createChatSession(session: InsertChatSession) {
  const newSession: ChatSession = {
    id: this.nextId(),
    active: true,
    createdAt: new Date().toISOString(),
    ...session
  };
  this.chatSessions.set(newSession.id, newSession);
  return newSession;
}

async updateChatSession(id: number, update: Partial<ChatSession>) {
  const existing = this.chatSessions.get(id);
  if (!existing) return undefined;

  const updated = { ...existing, ...update };
  this.chatSessions.set(id, updated);
  return updated;
}

/* ================= CHAT MESSAGES ================= */

async getChatMessages(sessionId: number) {
  return [...this.chatMessages.values()]
    .filter(m => m.sessionId === sessionId)
    .sort((a, b) =>
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
}

async createChatMessage(message: InsertChatMessage) {
  const newMessage: ChatMessage = {
    id: this.nextId(),
    timestamp: new Date().toISOString(),
    ...message
  };
  this.chatMessages.set(newMessage.id, newMessage);
  return newMessage;
}


/* ================= ARTICLES ================= */

async getArticles(category?: string) {
  const all = [...this.articles.values()];
  return category ? all.filter(a => a.category === category) : all;
}

async getArticle(id: number) {
  return this.articles.get(id);
}

async createArticle(article: InsertArticle) {
  const newArticle: Article = {
    id: this.nextId(),
    ...article
  };
  this.articles.set(newArticle.id, newArticle);
  return newArticle;
}

async searchArticles(query: string) {
  return [...this.articles.values()].filter(a =>
    a.title.toLowerCase().includes(query.toLowerCase()) ||
    a.content.toLowerCase().includes(query.toLowerCase())
  );
}


/* ================= CONTACT ================= */

async createContactSubmission(submission: InsertContactSubmission) {
  const newSubmission: ContactSubmission = {
    id: this.nextId(),
    createdAt: new Date().toISOString(),
    ...submission
  };
  this.contactSubmissions.set(newSubmission.id, newSubmission);
  return newSubmission;
}

  private nextId() {
    return this.currentId++;
  }

  private seedData() {
    // === Therapists ===
    const therapistData: InsertTherapist[] = [
      {
        name: "Dr. Sarah Mitchell",
        specialty: "Anxiety & Depression Specialist",
        experience: "8+ years experience with college students",
        rating: 4.9,
        reviews: 127,
        availability: "Mon-Fri 9AM-6PM",
        price: 75,
        imageUrl: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2",
      },
      {
        name: "Dr. Michael Chen",
        specialty: "Academic Stress & ADHD",
        experience: "12+ years in student counseling",
        rating: 4.8,
        reviews: 89,
        availability: "Tue-Sat 10AM-7PM",
        price: 80,
        imageUrl: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d",
      },
      {
        name: "Dr. Lisa Rodriguez",
        specialty: "Relationships & Social Anxiety",
        experience: "6+ years with young adults",
        rating: 4.9,
        reviews: 94,
        availability: "Mon-Thu 11AM-8PM",
        price: 70,
        imageUrl: "https://images.unsplash.com/photo-1594824476967-48c8b9642737",
      },
    ];

    therapistData.forEach((t) => this.createTherapist(t));

    // === Articles ===
    const articleData: InsertArticle[] = [
      {
        title: "5 Breathing Techniques to Reduce Anxiety Instantly",
        excerpt:
          "Learn simple yet effective breathing exercises that can calm your mind.",
        content: "Detailed article content...",
        category: "Stress Management",
        author: "Dr. Sarah Mitchell",
        readTime: "5 min read",
        imageUrl:
          "https://images.unsplash.com/photo-1506905925346-21bda4d32df4",
      },
      {
        title: "Managing Academic Stress: A Student's Guide",
        excerpt:
          "Discover practical strategies for handling academic pressure.",
        content: "Detailed article content...",
        category: "Academic Pressure",
        author: "Dr. Michael Chen",
        readTime: "8 min read",
        imageUrl:
          "https://images.unsplash.com/photo-1481627834876-b7833e8f5570",
      },
      {
        title: "Building Healthy Relationships in College",
        excerpt:
          "Navigate friendships and romantic relationships with clarity.",
        content: "Detailed article content...",
        category: "Relationships",
        author: "Dr. Lisa Rodriguez",
        readTime: "6 min read",
        imageUrl:
          "https://images.unsplash.com/photo-1529156069898-49953e39b3ac",
      },
      {
        title: "Daily Self-Care Practices for Students",
        excerpt:
          "Simple routines that fit into a busy schedule.",
        content: "Detailed article content...",
        category: "Self-Care",
        author: "Dr. Emma Thompson",
        readTime: "4 min read",
        imageUrl:
          "https://images.unsplash.com/photo-1506126613408-eca07ce68773",
      },
      {
        title: "The Student's Guide to Better Sleep",
        excerpt:
          "Evidence-based strategies to improve sleep quality.",
        content: "Detailed article content...",
        category: "Sleep & Wellness",
        author: "Dr. James Wilson",
        readTime: "7 min read",
        imageUrl:
          "https://images.unsplash.com/photo-1540518614846-7eded433c457",
      },
    ];

    articleData.forEach((a) => this.createArticle(a));
  }

  // -------- Implementations omitted for brevity --------
  // (All CRUD logic identical to what you built using Maps)

}

export const storage = new MemStorage();