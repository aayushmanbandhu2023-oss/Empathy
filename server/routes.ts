import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer } from "ws";
import { storage } from "./storage";
import OpenAI from "openai";
import dotenv from "dotenv";
dotenv.config({ path: "./server/.env" });
console.log("ENV CHECK:", process.env.OPENAI_API_KEY);
import { saveAppointmentCSV, getAppointmentsCSV } from "./storage";
import path from "path";
const filePath = path.resolve("server/mood.csv");
console.log("Writing to:", filePath);
if (!fs.existsSync(filePath)) {
  fs.writeFileSync(filePath, "id,mood,timestamp\n");
}

import {
  insertAppointmentSchema,
  insertMoodEntrySchema,
  insertChatSessionSchema,
  insertChatMessageSchema,
  insertContactSubmissionSchema,
} from "@shared/schema";

import { z } from "zod";
import fs from "fs";



export async function registerRoutes(app: Express): Promise<Server> {

  app.get("/debug-write", (req, res) => {
    const filePath = "C:/Users/User/Documents/EMPATHY-root/server/mood.csv";

    try {
      fs.appendFileSync(filePath, "DEBUG_LINE\n");
      console.log("DEBUG WRITE SUCCESS");
      res.send("WRITE SUCCESS");
    } catch (err) {
      console.error("DEBUG WRITE FAILED:", err);
      res.send("WRITE FAILED");
    }
  });

  console.log("API KEY:", process.env.OPENAI_API_KEY);
  /* ======================
     THERAPISTS
  ====================== */

  app.get("/api/therapists", async (req, res) => {
    try {
      const therapists = await storage.getTherapists();
      res.json(therapists);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch therapists" });
    }
  });

  app.get("/api/therapists/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const therapist = await storage.getTherapist(id);

      if (!therapist) {
        return res.status(404).json({ message: "Therapist not found" });
      }

      res.json(therapist);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch therapist" });
    }
  });

  /* ======================
     APPOINTMENTS
  ====================== */

  app.get("/api/appointments", async (req, res) => {
    try {
      const userId = req.query.userId
        ? parseInt(req.query.userId as string)
        : undefined;

      const appointments = await storage.getAppointments(userId);
      res.json(appointments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch appointments" });
    }
  });

  app.post("/api/appointments", async (req, res) => {
  try {
    await saveAppointmentCSV(req.body);

    res.status(201).json({
      message: "Appointment booked successfully",
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to save appointment" });
  }
});

app.get("/api/appointments", async (req, res) => {
  try {
    const data = await getAppointmentsCSV();
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch appointments" });
  }
});

let openai: any = null;

if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

app.post("/api/chat-sessions/:id/messages", async (req, res) => {
  try {
    const sessionId = parseInt(req.params.id);
    const message = req.body?.message||"";

// Mood detection
const moodKeywords = {
  sad: ["sad", "tired", "depressed"],
  anxious: ["anxious", "worried"],
  happy: ["happy", "good", "great"],
};

let detectedMood = "neutral";

for (const [mood, words] of Object.entries(moodKeywords)) {
  if (words.some((w) => message.toLowerCase().includes(w))) {
    detectedMood = mood;
  }
}

// ✅ WRITE TO CSV (THIS WILL WORK NOW)
const moodRow = `${Date.now()},${detectedMood},${new Date().toISOString()}\n`;

fs.appendFileSync(
  "C:/Users/User/Documents/EMPATHY-root/server/mood.csv",
  moodRow
);

console.log("MOOD SAVED:", detectedMood);
    // 1. Save USER message
    const userMessage = await storage.createChatMessage({
      sessionId,
      message,
      sender: "user",
    });

    // 2. Get previous messages (memory)
    const previousMessages = await storage.getChatMessages(sessionId);

    const formattedMessages = previousMessages.slice(-10).map(m => ({
      role: (m.sender === "user" ? "user" : "assistant") as "user"|"assistant",
      content: m.message,
    }));

   // 3. Call AI OR fallback
const responses = [
  "I'm here with you. Tell me more.",
  "That sounds tough. What’s been bothering you most?",
  "I hear you. When did this start?",
  "You're not alone in this. Want to share more?",
];

let reply = "";

try {
  if (openai) {
    const aiResponse = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `
You are an emotionally intelligent AI therapist.
- Be human
- Reflect emotions
- Ask 1 question
          `,
        },
        ...formattedMessages,
        {
          role: "user",
          content: message,
        },
      ],
    });

    reply =
      aiResponse.choices[0].message.content?.trim() || "";
  }
} catch (error) {
  console.log("AI failed, using fallback");
}

if (!reply) {
  const responses = [
    "That sounds really tough… what’s been going on?",
    "I hear you. When did this start affecting you?",
    "You're not alone in this. Want to talk more?",
    "That must be heavy. What’s been on your mind lately?",
  ];

  reply = responses[Math.floor(Math.random() * responses.length)];
}
    // 4. Save AI message
    const botMessage = await storage.createChatMessage({
      sessionId,
      message: reply,
      sender: "counselor",
    });

    // 5. Return both
    res.json(botMessage);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "AI failed" });
  }
});

  app.post("/api/appointments", async (req, res) => {
    try {
      const appointmentData = insertAppointmentSchema.parse(req.body);
      const appointment =
        await storage.createAppointment(appointmentData);

      res.status(201).json(appointment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          message: "Invalid appointment data",
          errors: error.errors,
        });
      }

      res.status(500).json({ message: "Failed to create appointment" });
    }
  });

  app.patch("/api/appointments/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const appointment =
        await storage.updateAppointment(id, req.body);

      if (!appointment) {
        return res.status(404).json({ message: "Appointment not found" });
      }

      res.json(appointment);
    } catch (error) {
      res.status(500).json({ message: "Failed to update appointment" });
    }
  });

  /* ======================
     MOOD ENTRIES
  ====================== */

  app.post("/api/mood", (req, res) => {
  const { score } = req.body;

  const row = `${Date.now()},${score},${new Date().toISOString()}\n`;

  const filePath = path.join(__dirname, "mood.csv");
fs.appendFileSync(filePath, row);

  res.json({ message: "Saved" });
});

app.get("/api/mood", (req, res) => {
  const data = fs.readFileSync(filePath, "utf-8");
  res.send(data);
});

app.get("/api/mood-graph", (req, res) => {
  try {
    const filePath = "C:/Users/User/Documents/EMPATHY-root/server/mood.csv";

    const data = fs.readFileSync(filePath, "utf-8");

    const rows = data.split("\n").slice(1); // skip header

    const parsed = rows
      .filter(Boolean)
      .map((row) => {
        const [id, mood, timestamp] = row.split(",");
        return {
          mood,
          date: new Date(timestamp).toLocaleDateString(),
        };
      });

    res.json(parsed);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load mood graph" });
  }
});

  app.get("/api/mood-entries", async (req, res) => {
    try {
      const userId = req.query.userId
        ? parseInt(req.query.userId as string)
        : undefined;

      const startDate = req.query.startDate as string;
      const endDate = req.query.endDate as string;
      
      let entries;

      if (userId && startDate && endDate) {
        entries = await storage.getMoodEntriesForDateRange(
          userId,
          startDate,
          endDate
        );
      } else {
        entries = await storage.getMoodEntries(userId);
      }

      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch mood entries" });
    }
  });

  app.post("/api/mood-entries", async (req, res) => {
    try {
      const entryData = insertMoodEntrySchema.parse(req.body);
      const entry = await storage.createMoodEntry(entryData);

      res.status(201).json(entry);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          message: "Invalid mood entry data",
          errors: error.errors,
        });
      }

      res.status(500).json({ message: "Failed to create mood entry" });
    }
  });

  /* ======================
     CHAT SESSIONS
  ====================== */

  app.get("/api/chat-sessions", async (req, res) => {
    try {
      const userId = req.query.userId
        ? parseInt(req.query.userId as string)
        : undefined;

      const sessions = await storage.getChatSessions(userId);
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch chat sessions" });
    }
  });

  app.post("/api/chat-sessions", async (req, res) => {
    try {
      const sessionData =
        insertChatSessionSchema.parse(req.body);

      const session =
        await storage.createChatSession(sessionData);

      res.status(201).json(session);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          message: "Invalid chat session data",
          errors: error.errors,
        });
      }

      res.status(500).json({ message: "Failed to create chat session" });
    }
  });

  app.get("/api/chat-sessions/:id/messages", async (req, res) => {
    try {
      const sessionId = parseInt(req.params.id);
      const messages =
        await storage.getChatMessages(sessionId);

      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch chat messages" });
    }
  });

  /* ======================
     ARTICLES
  ====================== */

  app.get("/api/articles", async (req, res) => {
    try {
      const category = req.query.category as string;
      const search = req.query.search as string;

      let articles;

      if (search) {
        articles = await storage.searchArticles(search);
      } else {
        articles = await storage.getArticles(category);
      }

      res.json(articles);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch articles" });
    }
  });

  app.get("/api/articles/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const article = await storage.getArticle(id);

      if (!article) {
        return res.status(404).json({ message: "Article not found" });
      }

      res.json(article);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch article" });
    }
  });

  /* ======================
     CONTACT
  ====================== */

  app.post("/api/contact", async (req, res) => {
    try {
      const submissionData =
        insertContactSubmissionSchema.parse(req.body);

      const submission =
        await storage.createContactSubmission(submissionData);

      res.status(201).json(submission);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          message: "Invalid contact data",
          errors: error.errors,
        });
      }

      res.status(500).json({
        message: "Failed to submit contact form",
      });
    }
  });

  /* ======================
     WEBSOCKET
  ====================== */

  const httpServer = createServer(app);

  const wss = new WebSocketServer({
    server: httpServer,
    path: "/chat-ws",
  });

  wss.on("connection", (ws) => {
    console.log("Client connected to chat");

    ws.on("message", async (data) => {
      try {
        const message = JSON.parse(data.toString());

        if (message.type === "chat_message") {
          const messageData =
            insertChatMessageSchema.parse({
              sessionId: message.sessionId,
              sender: message.sender,
              message: message.message,
            });

          const savedMessage =
            await storage.createChatMessage(messageData);

          // Broadcast
          wss.clients.forEach((client) => {
            if (client.readyState === 1) {
              client.send(
                JSON.stringify({
                  type: "chat_message",
                  data: savedMessage,
                })
              );
            }
          });

          // Simulated counselor response
          if (message.sender === "user") {
            setTimeout(async () => {
              const responses = [
                "I understand how you're feeling. Can you tell me more about what's been going on?",
                "That sounds really challenging. You're not alone in this.",
                "Thank you for sharing that with me. How long have you been experiencing this?",
                "I hear you. It takes courage to reach out for help.",
                "That's a valid concern. Let's work through this together.",
              ];
              const randomResponse =
                responses[Math.floor(Math.random() * responses.length)];

              const counselorMessage =
                await storage.createChatMessage({
                  sessionId: message.sessionId,
                  sender: "counselor",
                  message: randomResponse,
                });

              wss.clients.forEach((client) => {
                if (client.readyState === 1) {
                  client.send(
                    JSON.stringify({
                      type: "chat_message",
                      data: counselorMessage,
                    })
                  );
                }
              });
            }, 1000 + Math.random() * 2000);
          }
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    });

    ws.on("close", () => {
      console.log("Client disconnected from chat");
    });
  });

  return httpServer;
}