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

// GDPR/ePrivacy Consent Management
export const consents = pgTable("consents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"), // null for anonymous users
  anonId: text("anon_id"), // anonymous identifier for tracking
  policyVersion: text("policy_version").notNull(), // legal policy version
  copyVersion: text("copy_version").notNull(), // i18n copy version e.g. "sv-SE@2025-08-24"
  copyVariant: text("copy_variant").notNull(), // A/B variant id e.g. "A_community" | "B_personal"
  locale: text("locale").notNull().default('sv-SE'), // e.g. sv-SE
  categories: jsonb("categories").notNull().default(sql`'{"necessary":true,"analysis":false,"personalization":false,"marketing":false}'::jsonb`), // consent per category
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertConsentSchema = createInsertSchema(consents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Consent = typeof consents.$inferSelect;
export type InsertConsent = z.infer<typeof insertConsentSchema>;

// Focus Sessions
export const focusSessions = pgTable("focus_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  name: text("name").notNull(),
  duration: integer("duration").notNull(), // in minutes
  category: text("category").notNull(), // work, study, creative, etc.
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time"),
  actualDuration: integer("actual_duration"), // actual time focused
  breaksTaken: integer("breaks_taken").default(0),
  distractions: integer("distractions").default(0),
  mood: integer("mood"), // 1-10 scale
  productivity: integer("productivity"), // 1-10 scale
  notes: text("notes"),
  completed: boolean("completed").default(false),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Knowledge Quiz System
export const quizCategories = pgTable("quiz_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  description: text("description"),
  color: text("color").default("#6366f1"),
  icon: text("icon").default("brain"),
  difficulty: text("difficulty").notNull(), // beginner, intermediate, advanced
  isActive: boolean("is_active").default(true),
});

export const quizQuestions = pgTable("quiz_questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  categoryId: varchar("category_id").notNull(),
  question: text("question").notNull(),
  options: jsonb("options").notNull(), // Array of answer options
  correctAnswer: integer("correct_answer").notNull(), // Index of correct option
  explanation: text("explanation"),
  difficulty: text("difficulty").notNull(),
  points: integer("points").default(10),
  isActive: boolean("is_active").default(true),
});

export const userQuizProgress = pgTable("user_quiz_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  questionId: varchar("question_id").notNull(),
  selectedAnswer: integer("selected_answer").notNull(),
  isCorrect: boolean("is_correct").notNull(),
  pointsEarned: integer("points_earned").default(0),
  timeSpent: integer("time_spent"), // seconds
  timestamp: timestamp("timestamp").defaultNow(),
});

// Community System
export const communityPosts = pgTable("community_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull(), // tips, support, celebration, question
  tags: jsonb("tags").default(sql`'[]'::jsonb`), // Array of tags
  isAnonymous: boolean("is_anonymous").default(false),
  upvotes: integer("upvotes").default(0),
  downvotes: integer("downvotes").default(0),
  replyCount: integer("reply_count").default(0),
  isModerated: boolean("is_moderated").default(false),
  moderatorNotes: text("moderator_notes"),
  isHidden: boolean("is_hidden").default(false),
  isPinned: boolean("is_pinned").default(false),
  // Mira AI integration fields
  crisisLevel: varchar("crisis_level", { length: 10 }), // 'low', 'medium', 'high'
  miraResponded: boolean("mira_responded").default(false),
  miraResponseId: varchar("mira_response_id"),
  needsSupport: boolean("needs_support").default(false),
  suggestedTools: jsonb("suggested_tools").default(sql`'[]'::jsonb`),
  hormoneContext: jsonb("hormone_context").default(sql`'{}'::jsonb`),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const communityReplies = pgTable("community_replies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: varchar("post_id").notNull(),
  userId: varchar("user_id").notNull(),
  content: text("content").notNull(),
  isAnonymous: boolean("is_anonymous").default(false),
  upvotes: integer("upvotes").default(0),
  downvotes: integer("downvotes").default(0),
  isModerated: boolean("is_moderated").default(false),
  moderatorNotes: text("moderator_notes"),
  isHidden: boolean("is_hidden").default(false),
  // Mira AI integration fields
  isMiraResponse: boolean("is_mira_response").default(false),
  crisisLevel: varchar("crisis_level", { length: 10 }), // 'low', 'medium', 'high'
  suggestedTools: jsonb("suggested_tools").default(sql`'[]'::jsonb`),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const communityVotes = pgTable("community_votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  targetId: varchar("target_id").notNull(), // post or reply ID
  targetType: text("target_type").notNull(), // post or reply
  voteType: text("vote_type").notNull(), // upvote or downvote
  timestamp: timestamp("timestamp").defaultNow(),
});

// Medication Tracking
export const medications = pgTable("medications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  name: text("name").notNull(),
  dosage: text("dosage").notNull(),
  frequency: text("frequency").notNull(), // daily, twice_daily, etc.
  timeSchedule: jsonb("time_schedule").notNull(), // Array of times like ["08:00", "20:00"]
  startDate: text("start_date").notNull(),
  endDate: text("end_date"),
  prescribedBy: text("prescribed_by"),
  notes: text("notes"),
  isActive: boolean("is_active").default(true),
  reminderEnabled: boolean("reminder_enabled").default(true),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const medicationLogs = pgTable("medication_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  medicationId: varchar("medication_id").notNull(),
  userId: varchar("user_id").notNull(),
  scheduledTime: text("scheduled_time").notNull(), // HH:MM format
  actualTime: text("actual_time"), // When actually taken
  date: text("date").notNull(), // YYYY-MM-DD
  status: text("status").notNull(), // taken, missed, skipped
  sideEffects: jsonb("side_effects").default(sql`'[]'::jsonb`), // Array of side effects
  effectiveness: integer("effectiveness"), // 1-10 scale
  mood: integer("mood"), // 1-10 scale
  notes: text("notes"),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Consent Management
export const userConsents = pgTable("user_consents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  consentType: text("consent_type").notNull(), // privacy, data_processing, marketing, etc.
  consentVersion: text("consent_version").notNull(),
  isGranted: boolean("is_granted").notNull(),
  grantedAt: timestamp("granted_at").defaultNow(),
  revokedAt: timestamp("revoked_at"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`),
});

export const consentVersions = pgTable("consent_versions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(),
  version: text("version").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  isRequired: boolean("is_required").default(true),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Moderation System
export const moderationReports = pgTable("moderation_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  reporterId: varchar("reporter_id").notNull(),
  targetId: varchar("target_id").notNull(), // post or reply ID
  targetType: text("target_type").notNull(), // post or reply
  reason: text("reason").notNull(),
  description: text("description"),
  status: text("status").default("pending"), // pending, reviewed, resolved, dismissed
  moderatorId: varchar("moderator_id"),
  moderatorAction: text("moderator_action"),
  moderatorNotes: text("moderator_notes"),
  timestamp: timestamp("timestamp").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

export const userRoles = pgTable("user_roles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  role: text("role").notNull(), // user, moderator, admin
  grantedBy: varchar("granted_by"),
  grantedAt: timestamp("granted_at").defaultNow(),
  revokedAt: timestamp("revoked_at"),
});

// Onboarding system for ADHD-friendly user journey
export const onboardingAnswers = pgTable("onboarding_answers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  step: text("step").notNull(), // "goals" | "barriers" | "profile"
  data: jsonb("data").notNull(), // e.g. { "goals": ["fokus", "morgon"], "custom":"..." }
  createdAt: timestamp("created_at").defaultNow(),
});

// Learning memory (Mira's initial "profile")
export const miraProfileSeeds = pgTable("mira_profile_seeds", {
  userId: varchar("user_id").primaryKey(),
  focusWindow: text("focus_window"), // e.g. "morgon", "kväll", "oklart"
  topGoal: text("top_goal"), // e.g. "fokus", "morgon", ...
  topBarrier: text("top_barrier"), // e.g. "mobil", "startsvårighet"
  medSchedule: jsonb("med_schedule"), // e.g. { "morning": "08:00", "afternoon": null }
  cycleSupport: boolean("cycle_support").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Event logging (for research/analysis – anonymizable)
export const usageEvents = pgTable("usage_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  type: text("type").notNull(), // "signup" | "consent" | "onboarding" | "first_focus"
  payload: jsonb("payload").default(sql`'{}'::jsonb`),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas for new tables
export const insertFocusSessionSchema = createInsertSchema(focusSessions).omit({
  id: true,
  userId: true,
  timestamp: true,
});

export const insertQuizCategorySchema = createInsertSchema(quizCategories).omit({
  id: true,
});

export const insertQuizQuestionSchema = createInsertSchema(quizQuestions).omit({
  id: true,
});

export const insertUserQuizProgressSchema = createInsertSchema(userQuizProgress).omit({
  id: true,
  userId: true,
  timestamp: true,
});

export const insertCommunityPostSchema = createInsertSchema(communityPosts).omit({
  id: true,
  userId: true,
  upvotes: true,
  downvotes: true,
  replyCount: true,
  isModerated: true,
  moderatorNotes: true,
  isHidden: true,
  isPinned: true,
  timestamp: true,
});

export const insertCommunityReplySchema = createInsertSchema(communityReplies).omit({
  id: true,
  userId: true,
  upvotes: true,
  downvotes: true,
  isModerated: true,
  moderatorNotes: true,
  isHidden: true,
  timestamp: true,
});

export const insertMedicationSchema = createInsertSchema(medications).omit({
  id: true,
  userId: true,
  timestamp: true,
});

export const insertMedicationLogSchema = createInsertSchema(medicationLogs).omit({
  id: true,
  userId: true,
  timestamp: true,
});

export const insertUserConsentSchema = createInsertSchema(userConsents).omit({
  id: true,
  userId: true,
  grantedAt: true,
});

export const insertConsentVersionSchema = createInsertSchema(consentVersions).omit({
  id: true,
  createdAt: true,
});

export const insertOnboardingAnswerSchema = createInsertSchema(onboardingAnswers).omit({
  id: true,
  userId: true,
  createdAt: true,
});

export const insertMiraProfileSeedSchema = createInsertSchema(miraProfileSeeds).omit({
  createdAt: true,
});

export const insertUsageEventSchema = createInsertSchema(usageEvents).omit({
  id: true,
  createdAt: true,
});

// Type exports for new tables
export type FocusSession = typeof focusSessions.$inferSelect;
export type InsertFocusSession = z.infer<typeof insertFocusSessionSchema>;

export type QuizCategory = typeof quizCategories.$inferSelect;
export type InsertQuizCategory = z.infer<typeof insertQuizCategorySchema>;

export type QuizQuestion = typeof quizQuestions.$inferSelect;
export type InsertQuizQuestion = z.infer<typeof insertQuizQuestionSchema>;

export type UserQuizProgress = typeof userQuizProgress.$inferSelect;
export type InsertUserQuizProgress = z.infer<typeof insertUserQuizProgressSchema>;

export type CommunityPost = typeof communityPosts.$inferSelect;
export type InsertCommunityPost = z.infer<typeof insertCommunityPostSchema>;

export type CommunityReply = typeof communityReplies.$inferSelect;
export type InsertCommunityReply = z.infer<typeof insertCommunityReplySchema>;

export type CommunityVote = typeof communityVotes.$inferSelect;

export type Medication = typeof medications.$inferSelect;
export type InsertMedication = z.infer<typeof insertMedicationSchema>;

export type MedicationLog = typeof medicationLogs.$inferSelect;
export type InsertMedicationLog = z.infer<typeof insertMedicationLogSchema>;

export type UserConsent = typeof userConsents.$inferSelect;
export type InsertUserConsent = z.infer<typeof insertUserConsentSchema>;

export type ConsentVersion = typeof consentVersions.$inferSelect;
export type InsertConsentVersion = z.infer<typeof insertConsentVersionSchema>;

export type OnboardingAnswer = typeof onboardingAnswers.$inferSelect;
export type InsertOnboardingAnswer = z.infer<typeof insertOnboardingAnswerSchema>;

export type MiraProfileSeed = typeof miraProfileSeeds.$inferSelect;
export type InsertMiraProfileSeed = z.infer<typeof insertMiraProfileSeedSchema>;

export type UsageEvent = typeof usageEvents.$inferSelect;
export type InsertUsageEvent = z.infer<typeof insertUsageEventSchema>;

export type ModerationReport = typeof moderationReports.$inferSelect;
export type UserRole = typeof userRoles.$inferSelect;

// Device Integrations (smartwatch, wearables, etc.)
export const integrations = pgTable("integrations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  deviceType: text("device_type").notNull(), // "apple_watch", "google_watch", "samsung_watch", "fitbit"
  deviceName: text("device_name"), // e.g. "Apple Watch Series 9"
  status: text("status").notNull().default("pending"), // "pending", "connected", "disconnected", "error"
  lastSync: timestamp("last_sync"),
  syncEnabled: boolean("sync_enabled").default(true),
  dataTypes: jsonb("data_types").default(sql`'["heart_rate", "activity", "sleep"]'::jsonb`), // What data to sync
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`), // Device-specific config
  connectedAt: timestamp("connected_at"),
  disconnectedAt: timestamp("disconnected_at"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const insertIntegrationSchema = createInsertSchema(integrations).omit({
  id: true,
  userId: true,
  timestamp: true,
});

export type Integration = typeof integrations.$inferSelect;
export type InsertIntegration = z.infer<typeof insertIntegrationSchema>;

// Core Coaching Layer v1.0 - Silent Learning & Behavioral Observations
export const observations = pgTable("observations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  source: text("source").notNull(), // "chat", "app", "timer", "interaction"
  hintType: text("hint_type").notNull(), // "timing", "mood", "energy", "focus_duration", "break_preference"
  hintValue: text("hint_value").notNull(), // e.g. "morning_person", "needs_breaks", "focus_25min"
  evidence: jsonb("evidence").default(sql`'{}'::jsonb`), // Supporting data
  confidence: integer("confidence").default(50), // 0-100
});

export const preferences = pgTable("preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  key: text("key").notNull(), // "focus_window", "break_frequency", "notification_time"
  value: text("value").notNull(), // "morning", "15min", "08:00"
  confidence: integer("confidence").notNull().default(50), // 0-100, updated by nightly aggregation
  lastUpdated: timestamp("last_updated").notNull().defaultNow(),
  evidence: jsonb("evidence").default(sql`'{}'::jsonb`), // Supporting observations
});

export const interactions = pgTable("interactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  channel: text("channel").notNull(), // "chat", "notification", "widget"
  action: text("action").notNull(), // "nudge_shown", "step_completed", "dismissed"
  nudgeType: text("nudge_type"), // "checklist", "short_text", "voice"
  title: text("title"), // The suggested action title
  payload: jsonb("payload").default(sql`'{}'::jsonb`), // Additional data
  outcome: jsonb("outcome").default(sql`'{}'::jsonb`), // {completed_step, response_time, rating}
});

export const consentAudit = pgTable("consent_audit", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  type: text("type").notNull(), // "personalization", "location", "cycle", "research"
  value: boolean("value").notNull(), // true=granted, false=revoked
  textVersion: text("text_version").notNull(), // Version of consent text shown
  createdAt: timestamp("created_at").notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
});

// Insert schemas for new Core Coaching tables
export const insertObservationSchema = createInsertSchema(observations).omit({
  id: true,
  createdAt: true,
});

export const insertPreferenceSchema = createInsertSchema(preferences).omit({
  id: true,
  lastUpdated: true,
});

export const insertInteractionSchema = createInsertSchema(interactions).omit({
  id: true,
  createdAt: true,
});

export const insertConsentAuditSchema = createInsertSchema(consentAudit).omit({
  id: true,
  createdAt: true,
});

// Type exports for Core Coaching tables
export type Observation = typeof observations.$inferSelect;
export type InsertObservation = z.infer<typeof insertObservationSchema>;

export type Preference = typeof preferences.$inferSelect;
export type InsertPreference = z.infer<typeof insertPreferenceSchema>;

export type Interaction = typeof interactions.$inferSelect;
export type InsertInteraction = z.infer<typeof insertInteractionSchema>;

export type ConsentAuditEntry = typeof consentAudit.$inferSelect;
export type InsertConsentAuditEntry = z.infer<typeof insertConsentAuditSchema>;
