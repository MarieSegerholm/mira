import { loadEntitlements, saveEntitlements, loadDailyUsage, saveDailyUsage } from './memory';

export type Plan = 'free' | 'premium' | 'pro';

export interface Entitlements {
  plan: Plan;
  dailyChatQuota: number;
  forecastDays: number;
  features: string[];
}

const PLAN_FEATURES: Record<Plan, Entitlements> = {
  free: {
    plan: 'free',
    dailyChatQuota: 3,
    forecastDays: 7,
    features: ['basic_chat', 'cycle_tracking']
  },
  premium: {
    plan: 'premium',
    dailyChatQuota: -1, // unlimited
    forecastDays: 14,
    features: ['unlimited_chat', 'advanced_cycle', 'export_data']
  },
  pro: {
    plan: 'pro',
    dailyChatQuota: -1, // unlimited
    forecastDays: 14,
    features: ['unlimited_chat', 'advanced_cycle', 'export_data', 'priority_support', 'custom_coaching']
  }
};

export function getCurrentEntitlements(): Entitlements {
  const stored = loadEntitlements();
  return PLAN_FEATURES[stored.plan as Plan] || PLAN_FEATURES.free;
}

export function updateEntitlements(plan: Plan, user?: any): void {
  const entitlements = { plan, user };
  saveEntitlements(entitlements);
}

export function checkEntitlement(feature?: string): boolean {
  const entitlements = getCurrentEntitlements();
  
  if (feature) {
    return entitlements.features.includes(feature);
  }
  
  // Check daily chat quota
  const usage = loadDailyUsage();
  if (entitlements.dailyChatQuota === -1) {
    return true; // Unlimited
  }
  
  return usage.chats < entitlements.dailyChatQuota;
}

export function updateDailyUsage(): void {
  const usage = loadDailyUsage();
  usage.chats += 1;
  saveDailyUsage(usage);
}

export function getRemainingChats(): number {
  const entitlements = getCurrentEntitlements();
  if (entitlements.dailyChatQuota === -1) {
    return -1; // Unlimited
  }
  
  const usage = loadDailyUsage();
  return Math.max(0, entitlements.dailyChatQuota - usage.chats);
}

export function canUseForecast(days: number): boolean {
  const entitlements = getCurrentEntitlements();
  return days <= entitlements.forecastDays;
}

export function getPlanDisplayName(plan: Plan): string {
  const names = {
    free: 'Gratis',
    premium: 'Premium',
    pro: 'Pro'
  };
  return names[plan];
}

export function getPlanPrice(plan: Plan): string {
  const prices = {
    free: '0 kr',
    premium: '99 kr/mån',
    pro: '199 kr/mån'
  };
  return prices[plan];
}
