import { loadEntitlements, saveEntitlements, loadDailyUsage, saveDailyUsage } from './memory';

export type Plan = 'freemium' | 'premium' | 'pro';

export interface Entitlements {
  plan: Plan;
  dailyChatQuota: number;
  forecastDays: number;
  features: string[];
}

const PLAN_FEATURES: Record<Plan, Entitlements> = {
  freemium: {
    plan: 'freemium',
    dailyChatQuota: 3,
    forecastDays: 7,
    features: ['basic_chat', 'cycle_tracking', 'daily_planner', 'weekly_schedule', 'motivational_nudges']
  },
  premium: {
    plan: 'premium',
    dailyChatQuota: -1, // unlimited
    forecastDays: 14,
    features: ['unlimited_chat', 'voice_chat', 'all_adhd_tools', 'full_cycle_support', 'hormone_support', 'motivation_streaks', 'pdf_exports', 'priority_support']
  },
  pro: {
    plan: 'pro',
    dailyChatQuota: -1, // unlimited
    forecastDays: 14,
    features: ['unlimited_chat', 'voice_chat', 'all_adhd_tools', 'full_cycle_support', 'hormone_support', 'motivation_streaks', 'pdf_exports', 'priority_support', 'smart_adaptation', 'calendar_sync', 'weekly_insights', 'data_analysis', 'exclusive_lifehacks']
  }
};

export async function getCurrentEntitlements(): Promise<Entitlements> {
  
  const stored = await loadEntitlements();
  return PLAN_FEATURES[stored.plan as Plan] || PLAN_FEATURES.freemium; // Default to freemium
}

export function updateEntitlements(plan: Plan, user?: any): void {
  const entitlements = { plan, user };
  saveEntitlements(entitlements);
}

export async function checkEntitlement(feature?: string): Promise<boolean> {
  
  const entitlements = await getCurrentEntitlements();
  
  if (feature) {
    return entitlements.features.includes(feature);
  }
  
  // Check daily chat quota
  const usage = await loadDailyUsage();
  if (entitlements.dailyChatQuota === -1) {
    return true; // Unlimited
  }
  
  return usage.chats < entitlements.dailyChatQuota;
}

export async function updateDailyUsage(): Promise<void> {
  
  const usage = await loadDailyUsage();
  usage.chats += 1;
  await saveDailyUsage(usage);
}

export async function getRemainingChats(): Promise<number> {
  
  const entitlements = await getCurrentEntitlements();
  if (entitlements.dailyChatQuota === -1) {
    return -1; // Unlimited
  }
  
  const usage = await loadDailyUsage();
  return Math.max(0, entitlements.dailyChatQuota - usage.chats);
}

export async function canUseForecast(days: number): Promise<boolean> {
  
  const entitlements = await getCurrentEntitlements();
  return days <= entitlements.forecastDays;
}

export function getPlanDisplayName(plan: Plan): string {
  const names = {
    freemium: 'Freemium',
    premium: '🌟 Premium',
    pro: '🚀 Pro'
  };
  return names[plan];
}

export function getPlanPrice(plan: Plan): string {
  const prices = {
    freemium: 'Gratis',
    premium: '149 kr/mån',
    pro: '299 kr/mån'
  };
  return prices[plan];
}
