import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  message: text("message").notNull(),
  isUser: boolean("is_user").notNull().default(false),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const userStats = pgTable("user_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  streak: integer("streak").notNull().default(0),
  xp: integer("xp").notNull().default(0),
  level: integer("level").notNull().default(1),
  dailyChats: integer("daily_chats").notNull().default(0),
  lastActiveDate: text("last_active_date"),
});

export const cycleData = pgTable("cycle_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  lastPeriodStart: text("last_period_start").notNull(),
  cycleLength: integer("cycle_length").notNull().default(28),
  periodLength: integer("period_length").notNull().default(5),
  // Advanced tracking fields
  moodTracking: jsonb("mood_tracking").default(sql`'{}'::jsonb`), // Daily mood scores
  symptomTracking: jsonb("symptom_tracking").default(sql`'{}'::jsonb`), // Symptoms by day
  energyLevels: jsonb("energy_levels").default(sql`'{}'::jsonb`), // Daily energy tracking
  adhdSymptoms: jsonb("adhd_symptoms").default(sql`'{}'::jsonb`), // ADHD severity by cycle day
  customSymptoms: jsonb("custom_symptoms").default(sql`'{}'::jsonb`), // User-defined symptoms
  predictions: jsonb("predictions").default(sql`'{}'::jsonb`), // AI-generated insights
  lastUpdated: timestamp("last_updated").defaultNow(),
});

// Daily cycle entry for detailed tracking
export const dailyCycleEntries = pgTable("daily_cycle_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  date: text("date").notNull(), // YYYY-MM-DD format
  cycleDay: integer("cycle_day").notNull(),
  phase: text("phase").notNull(), // mens, follikulär, ovulation, luteal
  // Mood & Energy (1-10 scale)
  mood: integer("mood"), // 1=very bad, 10=excellent
  energy: integer("energy"), // 1=exhausted, 10=very energetic
  focus: integer("focus"), // 1=cannot concentrate, 10=laser focused
  motivation: integer("motivation"), // 1=no motivation, 10=very motivated
  // Physical symptoms (boolean or severity 1-5)
  cramps: integer("cramps").default(0),
  bloating: integer("bloating").default(0),
  headache: integer("headache").default(0),
  fatigue: integer("fatigue").default(0),
  // ADHD-related symptoms (1-10 scale)
  hyperactivity: integer("hyperactivity"),
  impulsivity: integer("impulsivity"),
  emotionalRegulation: integer("emotional_regulation"),
  // Notes
  notes: text("notes"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).pick({
  message: true,
  isUser: true,
});

export const insertUserStatsSchema = createInsertSchema(userStats).omit({
  id: true,
  userId: true,
});

export const insertCycleDataSchema = createInsertSchema(cycleData).omit({
  id: true,
  userId: true,
  lastUpdated: true,
});

export const insertDailyCycleEntrySchema = createInsertSchema(dailyCycleEntries).omit({
  id: true,
  userId: true,
  timestamp: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type UserStats = typeof userStats.$inferSelect;
export type CycleData = typeof cycleData.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type InsertUserStats = z.infer<typeof insertUserStatsSchema>;
export type InsertCycleData = z.infer<typeof insertCycleDataSchema>;
export type DailyCycleEntry = typeof dailyCycleEntries.$inferSelect;
export type InsertDailyCycleEntry = z.infer<typeof insertDailyCycleEntrySchema>;
