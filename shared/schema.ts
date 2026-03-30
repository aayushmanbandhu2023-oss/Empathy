import { z } from "zod";

/* =========================
   USER
========================= */

export const userSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().email(),
  createdAt: z.string()
});

export type User = z.infer<typeof userSchema>;

export const insertUserSchema = userSchema.omit({
  id: true,
  createdAt: true
});

export type InsertUser = z.infer<typeof insertUserSchema>;


/* =========================
   THERAPIST
========================= */

export const therapistSchema = z.object({
  id: z.number(),
  name: z.string(),
  specialty: z.string(),
  experience: z.string(),
  rating: z.number(),
  reviews: z.number(),
  availability: z.string(),
  price: z.number(),
  imageUrl: z.string(),
});

export type Therapist = z.infer<typeof therapistSchema>;

export const insertTherapistSchema = therapistSchema.omit({
  id: true
});

export type InsertTherapist = z.infer<typeof insertTherapistSchema>;


/* =========================
   APPOINTMENT
========================= */

export const appointmentSchema = z.object({
  id: z.number(),
  userId: z.number(),
  therapistId: z.number(),
  date: z.string(),
  time: z.string(),
  status: z.enum(["scheduled", "completed", "cancelled"]),
  createdAt: z.string()
});

export type Appointment = z.infer<typeof appointmentSchema>;

export const insertAppointmentSchema = appointmentSchema.omit({
  id: true,
  createdAt: true,
  status: true
});

export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;


/* =========================
   MOOD ENTRY
========================= */

export const moodEntrySchema = z.object({
  id: z.number(),
  userId: z.number(),
  mood: z.number().min(1).max(10),
  note: z.string().optional(),
  date: z.string(),
});

export type MoodEntry = z.infer<typeof moodEntrySchema>;

export const insertMoodEntrySchema = moodEntrySchema.omit({
  id: true
});

export type InsertMoodEntry = z.infer<typeof insertMoodEntrySchema>;


/* =========================
   CHAT SESSION
========================= */

export const chatSessionSchema = z.object({
  id: z.number(),
  userId: z.number().optional(),
  topic: z.string(),
  active: z.boolean(),
  createdAt: z.string()
});

export type ChatSession = z.infer<typeof chatSessionSchema>;

export const insertChatSessionSchema = chatSessionSchema.omit({
  id: true,
  active: true,
  createdAt: true
});

export type InsertChatSession = z.infer<typeof insertChatSessionSchema>;


/* =========================
   CHAT MESSAGE
========================= */

export const chatMessageSchema = z.object({
  id: z.number(),
  sessionId: z.number(),
  sender: z.enum(["user", "counselor"]),
  message: z.string(),
  timestamp: z.string()
});

export type ChatMessage = z.infer<typeof chatMessageSchema>;

export const insertChatMessageSchema = chatMessageSchema.omit({
  id: true,
  timestamp: true
});

export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;


/* =========================
   ARTICLE
========================= */

export const articleSchema = z.object({
  id: z.number(),
  title: z.string(),
  excerpt: z.string(),
  content: z.string(),
  category: z.string(),
  author: z.string(),
  readTime: z.string(),
  imageUrl: z.string()
});

export type Article = z.infer<typeof articleSchema>;

export const insertArticleSchema = articleSchema.omit({
  id: true
});

export type InsertArticle = z.infer<typeof insertArticleSchema>;


/* =========================
   CONTACT SUBMISSION
========================= */

export const contactSubmissionSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().email(),
  message: z.string(),
  createdAt: z.string()
});

export type ContactSubmission = z.infer<typeof contactSubmissionSchema>;

export const insertContactSubmissionSchema =
  contactSubmissionSchema.omit({
    id: true,
    createdAt: true
  });

export type InsertContactSubmission =
  z.infer<typeof insertContactSubmissionSchema>;

/* =========================
   IN-MEMORY TABLE EXPORTS
   (Fixes storage.ts imports)
========================= */

export const users: any[] = [];
export const therapists: any[] = [];
export const appointments: any[] = [];
export const moodEntries: any[] = [];
export const chatSessions: any[] = [];
export const chatMessages: any[] = [];
export const articles: any[] = [];
export const contactSubmissions: any[] = [];