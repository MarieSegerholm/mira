import {
  type User,
  type InsertUser,
  type ChatMessage,
  type InsertChatMessage,
  type UserStats,
  type InsertUserStats,
  type CycleData,
  type InsertCycleData,
  type DailyCycleEntry,
  type InsertDailyCycleEntry,
  type FocusSession,
  type InsertFocusSession,
  type QuizCategory,
  type InsertQuizCategory,
  type QuizQuestion,
  type InsertQuizQuestion,
  type UserQuizProgress,
  type InsertUserQuizProgress,
  type CommunityPost,
  type InsertCommunityPost,
  type CommunityReply,
  type InsertCommunityReply,
  type CommunityVote,
  type Medication,
  type InsertMedication,
  type MedicationLog,
  type InsertMedicationLog,
  type UserConsent,
  type InsertUserConsent,
  type ConsentVersion,
  type InsertConsentVersion,
  type ModerationReport,
  type UserRole,
  type Consent,
  type InsertConsent,
  type OnboardingAnswer,
  type InsertOnboardingAnswer,
  type MiraProfileSeed,
  type InsertMiraProfileSeed,
  type UsageEvent,
  type InsertUsageEvent,
  type Integration,
  type InsertIntegration,
  type Observation,
  type InsertObservation,
  type Preference,
  type InsertPreference,
  type Interaction,
  type InsertInteraction,
  type ConsentAuditEntry,
  type InsertConsentAuditEntry,
  users,
  chatMessages,
  userStats,
  cycleData,
  dailyCycleEntries,
  focusSessions,
  quizCategories,
  quizQuestions,
  userQuizProgress,
  communityPosts,
  communityReplies,
  communityVotes,
  medications,
  medicationLogs,
  userConsents,
  consentVersions,
  moderationReports,
  userRoles,
  consents,
  onboardingAnswers,
  miraProfileSeeds,
  usageEvents,
  integrations,
  observations,
  preferences,
  interactions,
  consentAudit,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql, asc } from "drizzle-orm";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Chat messages
  getChatMessages(userId: string, limit?: number): Promise<ChatMessage[]>;
  createChatMessage(userId: string, message: InsertChatMessage): Promise<ChatMessage>;

  // User stats
  getUserStats(userId: string): Promise<UserStats | undefined>;
  upsertUserStats(userId: string, stats: Partial<InsertUserStats>): Promise<UserStats>;

  // Cycle tracking
  getCycleData(userId: string): Promise<CycleData | undefined>;
  upsertCycleData(userId: string, cycleData: InsertCycleData): Promise<CycleData>;
  getDailyCycleEntries(userId: string, startDate?: string, endDate?: string): Promise<DailyCycleEntry[]>;
  upsertDailyCycleEntry(userId: string, entry: InsertDailyCycleEntry): Promise<DailyCycleEntry>;

  // Focus sessions
  getFocusSessions(userId: string, limit?: number): Promise<FocusSession[]>;
  createFocusSession(userId: string, session: InsertFocusSession): Promise<FocusSession>;
  updateFocusSession(sessionId: string, userId: string, updates: Partial<InsertFocusSession>): Promise<FocusSession | undefined>;

  // Quiz system
  getQuizCategories(): Promise<QuizCategory[]>;
  createQuizCategory(category: InsertQuizCategory): Promise<QuizCategory>;
  getQuizQuestions(categoryId: string): Promise<QuizQuestion[]>;
  createQuizQuestion(question: InsertQuizQuestion): Promise<QuizQuestion>;
  getUserQuizProgress(userId: string, categoryId?: string): Promise<UserQuizProgress[]>;
  createUserQuizProgress(userId: string, progress: InsertUserQuizProgress): Promise<UserQuizProgress>;

  // Community system
  getCommunityPosts(category?: string, limit?: number): Promise<CommunityPost[]>;
  createCommunityPost(userId: string, post: InsertCommunityPost): Promise<CommunityPost>;
  updateCommunityPost(postId: string, updates: any): Promise<CommunityPost | undefined>;
  getCommunityReplies(postId: string): Promise<CommunityReply[]>;
  createCommunityReply(userId: string, reply: InsertCommunityReply): Promise<CommunityReply>;
  createCommunityVote(userId: string, targetId: string, targetType: string, voteType: string): Promise<CommunityVote>;
  removeCommunityVote(userId: string, targetId: string): Promise<void>;

  // Medication tracking
  getMedications(userId: string): Promise<Medication[]>;
  createMedication(userId: string, medication: InsertMedication): Promise<Medication>;
  updateMedication(medicationId: string, userId: string, updates: Partial<InsertMedication>): Promise<Medication | undefined>;
  getMedicationLogs(userId: string, date?: string): Promise<MedicationLog[]>;
  createMedicationLog(userId: string, log: InsertMedicationLog): Promise<MedicationLog>;

  // Consent management (legacy)
  getUserConsents(userId: string): Promise<UserConsent[]>;
  createUserConsent(userId: string, consent: InsertUserConsent): Promise<UserConsent>;
  getConsentVersions(type?: string): Promise<ConsentVersion[]>;
  createConsentVersion(version: InsertConsentVersion): Promise<ConsentVersion>;
  
  // GDPR/ePrivacy Consent operations
  getConsentByUserId(userId: string): Promise<Consent | null>;
  getConsentByAnonId(anonId: string): Promise<Consent | null>;
  createConsent(data: InsertConsent): Promise<Consent>;
  updateConsent(id: string, updates: Partial<Consent>): Promise<Consent | null>;
  
  // Onboarding system
  getOnboardingAnswers(userId: string): Promise<OnboardingAnswer[]>;
  createOnboardingAnswer(userId: string, answer: InsertOnboardingAnswer): Promise<OnboardingAnswer>;
  getMiraProfileSeed(userId: string): Promise<MiraProfileSeed | null>;
  createMiraProfileSeed(seed: InsertMiraProfileSeed): Promise<MiraProfileSeed>;
  updateMiraProfileSeed(userId: string, updates: Partial<InsertMiraProfileSeed>): Promise<MiraProfileSeed | null>;
  createUsageEvent(event: InsertUsageEvent): Promise<UsageEvent>;
  getUserUsageEvents(userId: string, type?: string): Promise<UsageEvent[]>;

  // Moderation
  getModerationReports(status?: string): Promise<ModerationReport[]>;
  createModerationReport(reporterId: string, targetId: string, targetType: string, reason: string, description?: string): Promise<ModerationReport>;
  getUserRoles(userId: string): Promise<UserRole[]>;

  // Device Integrations
  getUserIntegrations(userId: string): Promise<Integration[]>;
  createIntegration(userId: string, integration: InsertIntegration): Promise<Integration>;
  updateIntegration(integrationId: string, userId: string, updates: Partial<InsertIntegration>): Promise<Integration | undefined>;
  deleteIntegration(integrationId: string, userId: string): Promise<void>;

  // Core Coaching Layer v1.0 - Silent Learning & Behavioral Observations
  createObservation(userId: string, observation: InsertObservation): Promise<Observation>;
  getUserObservations(userId: string, source?: string, hintType?: string, limit?: number): Promise<Observation[]>;
  getObservationCount(userId: string, hintType: string, since?: Date): Promise<number>;

  // User Preferences (learned from observations)
  getUserPreferences(userId: string): Promise<Preference[]>;
  getUserPreference(userId: string, key: string): Promise<Preference | null>;
  upsertPreference(userId: string, preference: InsertPreference): Promise<Preference>;
  updatePreferenceConfidence(userId: string, key: string, confidence: number): Promise<void>;

  // Interaction Tracking (nudges and responses)
  createInteraction(userId: string, interaction: InsertInteraction): Promise<Interaction>;
  getUserInteractions(userId: string, channel?: string, action?: string, limit?: number): Promise<Interaction[]>;
  getInteractionsByTimeRange(userId: string, startDate: Date, endDate: Date): Promise<Interaction[]>;

  // Consent Audit (GDPR compliance for coaching features)
  createConsentAuditEntry(userId: string, consentAudit: InsertConsentAuditEntry): Promise<ConsentAuditEntry>;
  getUserConsentHistory(userId: string, type?: string): Promise<ConsentAuditEntry[]>;
  getLatestConsent(userId: string, type: string): Promise<ConsentAuditEntry | null>;
}

export class DatabaseStorage implements IStorage {
  // User management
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

  // Chat messages
  async getChatMessages(userId: string, limit = 50): Promise<ChatMessage[]> {
    return await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.userId, userId))
      .orderBy(desc(chatMessages.timestamp))
      .limit(limit);
  }

  async createChatMessage(userId: string, message: InsertChatMessage): Promise<ChatMessage> {
    const [chatMessage] = await db
      .insert(chatMessages)
      .values({ ...message, userId })
      .returning();
    return chatMessage;
  }

  // User stats
  async getUserStats(userId: string): Promise<UserStats | undefined> {
    const [stats] = await db.select().from(userStats).where(eq(userStats.userId, userId));
    return stats || undefined;
  }

  async upsertUserStats(userId: string, stats: Partial<InsertUserStats>): Promise<UserStats> {
    // First check if stats exist
    const existing = await this.getUserStats(userId);
    
    if (existing) {
      // Update existing
      const [userStat] = await db
        .update(userStats)
        .set(stats)
        .where(eq(userStats.userId, userId))
        .returning();
      return userStat;
    } else {
      // Insert new with defaults
      const [userStat] = await db
        .insert(userStats)
        .values({ 
          streak: 0,
          xp: 0, 
          level: 1,
          dailyChats: 0,
          ...stats, 
          userId 
        })
        .returning();
      return userStat;
    }
  }

  // Cycle tracking
  async getCycleData(userId: string): Promise<CycleData | undefined> {
    const [cycle] = await db.select().from(cycleData).where(eq(cycleData.userId, userId));
    return cycle || undefined;
  }

  async upsertCycleData(userId: string, insertCycleData: InsertCycleData): Promise<CycleData> {
    // First check if data exists
    const existing = await this.getCycleData(userId);
    
    if (existing) {
      // Update existing
      const [cycle] = await db
        .update(cycleData)
        .set({ ...insertCycleData, lastUpdated: sql`now()` })
        .where(eq(cycleData.userId, userId))
        .returning();
      return cycle;
    } else {
      // Insert new
      const [cycle] = await db
        .insert(cycleData)
        .values({ ...insertCycleData, userId })
        .returning();
      return cycle;
    }
  }

  async getDailyCycleEntries(userId: string, startDate?: string, endDate?: string): Promise<DailyCycleEntry[]> {
    let conditions = [eq(dailyCycleEntries.userId, userId)];
    
    if (startDate && endDate) {
      conditions.push(
        sql`${dailyCycleEntries.date} >= ${startDate}`,
        sql`${dailyCycleEntries.date} <= ${endDate}`
      );
    }
    
    return await db
      .select()
      .from(dailyCycleEntries)
      .where(and(...conditions))
      .orderBy(asc(dailyCycleEntries.date));
  }

  async upsertDailyCycleEntry(userId: string, entry: InsertDailyCycleEntry): Promise<DailyCycleEntry> {
    const [dailyEntry] = await db
      .insert(dailyCycleEntries)
      .values({ ...entry, userId })
      .onConflictDoUpdate({
        target: [dailyCycleEntries.userId, dailyCycleEntries.date],
        set: entry,
      })
      .returning();
    return dailyEntry;
  }

  // Focus sessions
  async getFocusSessions(userId: string, limit = 20): Promise<FocusSession[]> {
    return await db
      .select()
      .from(focusSessions)
      .where(eq(focusSessions.userId, userId))
      .orderBy(desc(focusSessions.timestamp))
      .limit(limit);
  }

  async createFocusSession(userId: string, session: InsertFocusSession): Promise<FocusSession> {
    const [focusSession] = await db
      .insert(focusSessions)
      .values({ ...session, userId })
      .returning();
    return focusSession;
  }

  async updateFocusSession(sessionId: string, userId: string, updates: Partial<InsertFocusSession>): Promise<FocusSession | undefined> {
    const [session] = await db
      .update(focusSessions)
      .set(updates)
      .where(and(eq(focusSessions.id, sessionId), eq(focusSessions.userId, userId)))
      .returning();
    return session || undefined;
  }

  // Quiz system
  async getQuizCategories(): Promise<QuizCategory[]> {
    return await db.select().from(quizCategories).where(eq(quizCategories.isActive, true));
  }

  async createQuizCategory(category: InsertQuizCategory): Promise<QuizCategory> {
    const [quizCategory] = await db.insert(quizCategories).values(category).returning();
    return quizCategory;
  }

  async getQuizQuestions(categoryId: string): Promise<QuizQuestion[]> {
    return await db
      .select()
      .from(quizQuestions)
      .where(and(eq(quizQuestions.categoryId, categoryId), eq(quizQuestions.isActive, true)));
  }

  async createQuizQuestion(question: InsertQuizQuestion): Promise<QuizQuestion> {
    const [quizQuestion] = await db.insert(quizQuestions).values(question).returning();
    return quizQuestion;
  }

  async getUserQuizProgress(userId: string, categoryId?: string): Promise<UserQuizProgress[]> {
    if (categoryId) {
      const results = await db
        .select({
          id: userQuizProgress.id,
          userId: userQuizProgress.userId,
          questionId: userQuizProgress.questionId,
          selectedAnswer: userQuizProgress.selectedAnswer,
          isCorrect: userQuizProgress.isCorrect,
          pointsEarned: userQuizProgress.pointsEarned,
          timeSpent: userQuizProgress.timeSpent,
          timestamp: userQuizProgress.timestamp,
        })
        .from(userQuizProgress)
        .innerJoin(quizQuestions, eq(userQuizProgress.questionId, quizQuestions.id))
        .where(and(eq(userQuizProgress.userId, userId), eq(quizQuestions.categoryId, categoryId)))
        .orderBy(desc(userQuizProgress.timestamp));
      return results;
    }
    
    return await db
      .select()
      .from(userQuizProgress)
      .where(eq(userQuizProgress.userId, userId))
      .orderBy(desc(userQuizProgress.timestamp));
  }

  async createUserQuizProgress(userId: string, progress: InsertUserQuizProgress): Promise<UserQuizProgress> {
    const [quizProgress] = await db
      .insert(userQuizProgress)
      .values({ ...progress, userId })
      .returning();
    return quizProgress;
  }

  // Community system
  async getCommunityPosts(category?: string, limit = 20): Promise<CommunityPost[]> {
    let conditions = [eq(communityPosts.isHidden, false)];
    
    if (category) {
      conditions.push(eq(communityPosts.category, category));
    }
    
    return await db
      .select()
      .from(communityPosts)
      .where(and(...conditions))
      .orderBy(desc(communityPosts.isPinned), desc(communityPosts.timestamp))
      .limit(limit);
  }

  async createCommunityPost(userId: string, post: InsertCommunityPost): Promise<CommunityPost> {
    const [communityPost] = await db
      .insert(communityPosts)
      .values({ ...post, userId })
      .returning();
    return communityPost;
  }

  async updateCommunityPost(postId: string, updates: any): Promise<CommunityPost | undefined> {
    const [post] = await db
      .update(communityPosts)
      .set(updates)
      .where(eq(communityPosts.id, postId))
      .returning();
    return post || undefined;
  }

  async getCommunityReplies(postId: string): Promise<CommunityReply[]> {
    return await db
      .select()
      .from(communityReplies)
      .where(and(eq(communityReplies.postId, postId), eq(communityReplies.isHidden, false)))
      .orderBy(asc(communityReplies.timestamp));
  }

  async createCommunityReply(userId: string, reply: InsertCommunityReply): Promise<CommunityReply> {
    const [communityReply] = await db
      .insert(communityReplies)
      .values({ ...reply, userId })
      .returning();
    
    // Update reply count on the post
    await db
      .update(communityPosts)
      .set({ replyCount: sql`${communityPosts.replyCount} + 1` })
      .where(eq(communityPosts.id, reply.postId));
    
    return communityReply;
  }

  async createCommunityVote(userId: string, targetId: string, targetType: string, voteType: string): Promise<CommunityVote> {
    // Remove existing vote if any
    await this.removeCommunityVote(userId, targetId);
    
    const [vote] = await db
      .insert(communityVotes)
      .values({ userId, targetId, targetType, voteType })
      .returning();
    
    // Update vote counts
    const column = voteType === "upvote" ? "upvotes" : "downvotes";
    const table = targetType === "post" ? communityPosts : communityReplies;
    
    await db
      .update(table)
      .set({ [column]: sql`${table[column]} + 1` })
      .where(eq(table.id, targetId));
    
    return vote;
  }

  async removeCommunityVote(userId: string, targetId: string): Promise<void> {
    const [existingVote] = await db
      .select()
      .from(communityVotes)
      .where(and(eq(communityVotes.userId, userId), eq(communityVotes.targetId, targetId)));
    
    if (existingVote) {
      await db
        .delete(communityVotes)
        .where(and(eq(communityVotes.userId, userId), eq(communityVotes.targetId, targetId)));
      
      // Decrease vote count
      const column = existingVote.voteType === "upvote" ? "upvotes" : "downvotes";
      const table = existingVote.targetType === "post" ? communityPosts : communityReplies;
      
      await db
        .update(table)
        .set({ [column]: sql`GREATEST(0, ${table[column]} - 1)` })
        .where(eq(table.id, targetId));
    }
  }

  // Medication tracking
  async getMedications(userId: string): Promise<Medication[]> {
    return await db
      .select()
      .from(medications)
      .where(and(eq(medications.userId, userId), eq(medications.isActive, true)))
      .orderBy(desc(medications.timestamp));
  }

  async createMedication(userId: string, medication: InsertMedication): Promise<Medication> {
    const [med] = await db
      .insert(medications)
      .values({ ...medication, userId })
      .returning();
    return med;
  }

  async updateMedication(medicationId: string, userId: string, updates: Partial<InsertMedication>): Promise<Medication | undefined> {
    const [medication] = await db
      .update(medications)
      .set(updates)
      .where(and(eq(medications.id, medicationId), eq(medications.userId, userId)))
      .returning();
    return medication || undefined;
  }

  async getMedicationLogs(userId: string, date?: string): Promise<MedicationLog[]> {
    let conditions = [eq(medicationLogs.userId, userId)];
    
    if (date) {
      conditions.push(eq(medicationLogs.date, date));
    }
    
    return await db
      .select()
      .from(medicationLogs)
      .where(and(...conditions))
      .orderBy(desc(medicationLogs.timestamp));
  }

  async createMedicationLog(userId: string, log: InsertMedicationLog): Promise<MedicationLog> {
    const [medicationLog] = await db
      .insert(medicationLogs)
      .values({ ...log, userId })
      .returning();
    return medicationLog;
  }

  // Consent management
  async getUserConsents(userId: string): Promise<UserConsent[]> {
    return await db
      .select()
      .from(userConsents)
      .where(eq(userConsents.userId, userId))
      .orderBy(desc(userConsents.grantedAt));
  }

  async createUserConsent(userId: string, consent: InsertUserConsent): Promise<UserConsent> {
    const [userConsent] = await db
      .insert(userConsents)
      .values({ ...consent, userId })
      .returning();
    return userConsent;
  }

  async getConsentVersions(type?: string): Promise<ConsentVersion[]> {
    let conditions = [eq(consentVersions.isActive, true)];
    
    if (type) {
      conditions.push(eq(consentVersions.type, type));
    }
    
    return await db
      .select()
      .from(consentVersions)
      .where(and(...conditions))
      .orderBy(desc(consentVersions.createdAt));
  }

  async createConsentVersion(version: InsertConsentVersion): Promise<ConsentVersion> {
    const [consentVersion] = await db.insert(consentVersions).values(version).returning();
    return consentVersion;
  }

  // Moderation
  async getModerationReports(status?: string): Promise<ModerationReport[]> {
    if (status) {
      return await db
        .select()
        .from(moderationReports)
        .where(eq(moderationReports.status, status))
        .orderBy(desc(moderationReports.timestamp));
    }
    
    return await db
      .select()
      .from(moderationReports)
      .orderBy(desc(moderationReports.timestamp));
  }

  async createModerationReport(reporterId: string, targetId: string, targetType: string, reason: string, description?: string): Promise<ModerationReport> {
    const [report] = await db
      .insert(moderationReports)
      .values({ reporterId, targetId, targetType, reason, description })
      .returning();
    return report;
  }

  async getUserRoles(userId: string): Promise<UserRole[]> {
    return await db
      .select()
      .from(userRoles)
      .where(and(eq(userRoles.userId, userId), sql`${userRoles.revokedAt} IS NULL`));
  }

  // GDPR/ePrivacy Consent operations
  async getConsentByUserId(userId: string): Promise<Consent | null> {
    const [consent] = await db
      .select()
      .from(consents)
      .where(eq(consents.userId, userId))
      .orderBy(desc(consents.createdAt))
      .limit(1);
    return consent || null;
  }

  async getConsentByAnonId(anonId: string): Promise<Consent | null> {
    const [consent] = await db
      .select()
      .from(consents)
      .where(eq(consents.anonId, anonId))
      .orderBy(desc(consents.createdAt))
      .limit(1);
    return consent || null;
  }

  async createConsent(data: InsertConsent): Promise<Consent> {
    const [consent] = await db
      .insert(consents)
      .values(data)
      .returning();
    return consent;
  }

  async updateConsent(id: string, updates: Partial<Consent>): Promise<Consent | null> {
    const [consent] = await db
      .update(consents)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(consents.id, id))
      .returning();
    return consent || null;
  }

  // Onboarding system
  async getOnboardingAnswers(userId: string): Promise<OnboardingAnswer[]> {
    return await db
      .select()
      .from(onboardingAnswers)
      .where(eq(onboardingAnswers.userId, userId))
      .orderBy(desc(onboardingAnswers.createdAt));
  }

  async createOnboardingAnswer(userId: string, answer: InsertOnboardingAnswer): Promise<OnboardingAnswer> {
    const [onboardingAnswer] = await db
      .insert(onboardingAnswers)
      .values({ ...answer, userId })
      .returning();
    return onboardingAnswer;
  }

  async getMiraProfileSeed(userId: string): Promise<MiraProfileSeed | null> {
    const [seed] = await db
      .select()
      .from(miraProfileSeeds)
      .where(eq(miraProfileSeeds.userId, userId))
      .limit(1);
    return seed || null;
  }

  async createMiraProfileSeed(seed: InsertMiraProfileSeed): Promise<MiraProfileSeed> {
    const [miraProfileSeed] = await db
      .insert(miraProfileSeeds)
      .values(seed)
      .returning();
    return miraProfileSeed;
  }

  async updateMiraProfileSeed(userId: string, updates: Partial<InsertMiraProfileSeed>): Promise<MiraProfileSeed | null> {
    const [seed] = await db
      .update(miraProfileSeeds)
      .set(updates)
      .where(eq(miraProfileSeeds.userId, userId))
      .returning();
    return seed || null;
  }

  async createUsageEvent(event: InsertUsageEvent): Promise<UsageEvent> {
    const [usageEvent] = await db
      .insert(usageEvents)
      .values(event)
      .returning();
    return usageEvent;
  }

  async getUserUsageEvents(userId: string, type?: string): Promise<UsageEvent[]> {
    let conditions = [eq(usageEvents.userId, userId)];
    
    if (type) {
      conditions.push(eq(usageEvents.type, type));
    }
    
    return await db
      .select()
      .from(usageEvents)
      .where(and(...conditions))
      .orderBy(desc(usageEvents.createdAt));
  }

  // Device Integrations
  async getUserIntegrations(userId: string): Promise<Integration[]> {
    return await db
      .select()
      .from(integrations)
      .where(eq(integrations.userId, userId))
      .orderBy(desc(integrations.timestamp));
  }

  async createIntegration(userId: string, integration: InsertIntegration): Promise<Integration> {
    const [newIntegration] = await db
      .insert(integrations)
      .values({ ...integration, userId })
      .returning();
    return newIntegration;
  }

  async updateIntegration(integrationId: string, userId: string, updates: Partial<InsertIntegration>): Promise<Integration | undefined> {
    const [integration] = await db
      .update(integrations)
      .set(updates)
      .where(and(eq(integrations.id, integrationId), eq(integrations.userId, userId)))
      .returning();
    return integration || undefined;
  }

  async deleteIntegration(integrationId: string, userId: string): Promise<void> {
    await db
      .delete(integrations)
      .where(and(eq(integrations.id, integrationId), eq(integrations.userId, userId)));
  }

  // Core Coaching Layer v1.0 - Silent Learning & Behavioral Observations
  async createObservation(userId: string, observation: InsertObservation): Promise<Observation> {
    const [obs] = await db
      .insert(observations)
      .values({ ...observation, userId })
      .returning();
    return obs;
  }

  async getUserObservations(userId: string, source?: string, hintType?: string, limit = 50): Promise<Observation[]> {
    let conditions = [eq(observations.userId, userId)];
    
    if (source) {
      conditions.push(eq(observations.source, source));
    }
    
    if (hintType) {
      conditions.push(eq(observations.hintType, hintType));
    }
    
    return await db
      .select()
      .from(observations)
      .where(and(...conditions))
      .orderBy(desc(observations.createdAt))
      .limit(limit);
  }

  async getObservationCount(userId: string, hintType: string, since?: Date): Promise<number> {
    let conditions = [eq(observations.userId, userId), eq(observations.hintType, hintType)];
    
    if (since) {
      conditions.push(sql`${observations.createdAt} >= ${since}`);
    }
    
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(observations)
      .where(and(...conditions));
    
    return result[0]?.count || 0;
  }

  // User Preferences (learned from observations)
  async getUserPreferences(userId: string): Promise<Preference[]> {
    return await db
      .select()
      .from(preferences)
      .where(eq(preferences.userId, userId))
      .orderBy(desc(preferences.confidence), desc(preferences.lastUpdated));
  }

  async getUserPreference(userId: string, key: string): Promise<Preference | null> {
    const [preference] = await db
      .select()
      .from(preferences)
      .where(and(eq(preferences.userId, userId), eq(preferences.key, key)))
      .limit(1);
    return preference || null;
  }

  async upsertPreference(userId: string, preference: InsertPreference): Promise<Preference> {
    const [pref] = await db
      .insert(preferences)
      .values({ ...preference, userId })
      .onConflictDoUpdate({
        target: [preferences.userId, preferences.key],
        set: {
          value: preference.value,
          confidence: preference.confidence,
          evidence: preference.evidence,
          lastUpdated: sql`now()`,
        },
      })
      .returning();
    return pref;
  }

  async updatePreferenceConfidence(userId: string, key: string, confidence: number): Promise<void> {
    await db
      .update(preferences)
      .set({ 
        confidence,
        lastUpdated: sql`now()`,
      })
      .where(and(eq(preferences.userId, userId), eq(preferences.key, key)));
  }

  // Interaction Tracking (nudges and responses)
  async createInteraction(userId: string, interaction: InsertInteraction): Promise<Interaction> {
    const [inter] = await db
      .insert(interactions)
      .values({ ...interaction, userId })
      .returning();
    return inter;
  }

  async getUserInteractions(userId: string, channel?: string, action?: string, limit = 100): Promise<Interaction[]> {
    let conditions = [eq(interactions.userId, userId)];
    
    if (channel) {
      conditions.push(eq(interactions.channel, channel));
    }
    
    if (action) {
      conditions.push(eq(interactions.action, action));
    }
    
    return await db
      .select()
      .from(interactions)
      .where(and(...conditions))
      .orderBy(desc(interactions.createdAt))
      .limit(limit);
  }

  async getInteractionsByTimeRange(userId: string, startDate: Date, endDate: Date): Promise<Interaction[]> {
    return await db
      .select()
      .from(interactions)
      .where(and(
        eq(interactions.userId, userId),
        sql`${interactions.createdAt} >= ${startDate}`,
        sql`${interactions.createdAt} <= ${endDate}`
      ))
      .orderBy(desc(interactions.createdAt));
  }

  // Consent Audit (GDPR compliance for coaching features)
  async createConsentAuditEntry(userId: string, consentAuditData: InsertConsentAuditEntry): Promise<ConsentAuditEntry> {
    const [audit] = await db
      .insert(consentAudit)
      .values({ ...consentAuditData, userId })
      .returning();
    return audit;
  }

  async getUserConsentHistory(userId: string, type?: string): Promise<ConsentAuditEntry[]> {
    let conditions = [eq(consentAudit.userId, userId)];
    
    if (type) {
      conditions.push(eq(consentAudit.type, type));
    }
    
    return await db
      .select()
      .from(consentAudit)
      .where(and(...conditions))
      .orderBy(desc(consentAudit.createdAt));
  }

  async getLatestConsent(userId: string, type: string): Promise<ConsentAuditEntry | null> {
    const [consent] = await db
      .select()
      .from(consentAudit)
      .where(and(eq(consentAudit.userId, userId), eq(consentAudit.type, type)))
      .orderBy(desc(consentAudit.createdAt))
      .limit(1);
    return consent || null;
  }
}

export const storage = new DatabaseStorage();
