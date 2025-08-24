import { loadEntitlements, saveEntitlements, loadDailyUsage, saveDailyUsage } from './memory';
import { isSupabaseDemo } from './supabase';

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

export async function getCurrentEntitlements(): Promise<Entitlements> {
  // In demo mode, always give premium access
  if (isSupabaseDemo) {
    console.log('📡 Demo mode: Returning premium entitlements');
    return PLAN_FEATURES.premium;
  }
  
  const stored = await loadEntitlements();
  return PLAN_FEATURES[stored.plan as Plan] || PLAN_FEATURES.premium; // Default to premium in demo
}

export function updateEntitlements(plan: Plan, user?: any): void {
  const entitlements = { plan, user };
  saveEntitlements(entitlements);
}

export async function checkEntitlement(feature?: string): Promise<boolean> {
  // In demo mode, always allow everything
  if (isSupabaseDemo) {
    console.log('📡 Demo mode: Allowing all entitlements');
    return true;
  }
  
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
  // In demo mode, don't track usage
  if (isSupabaseDemo) {
    console.log('📡 Demo mode: Skipping usage update');
    return;
  }
  
  const usage = await loadDailyUsage();
  usage.chats += 1;
  await saveDailyUsage(usage);
}

export async function getRemainingChats(): Promise<number> {
  // In demo mode, always return unlimited
  if (isSupabaseDemo) {
    console.log('📡 Demo mode: Unlimited chats remaining');
    return -1; // Unlimited
  }
  
  const entitlements = await getCurrentEntitlements();
  if (entitlements.dailyChatQuota === -1) {
    return -1; // Unlimited
  }
  
  const usage = await loadDailyUsage();
  return Math.max(0, entitlements.dailyChatQuota - usage.chats);
}

export async function canUseForecast(days: number): Promise<boolean> {
  // In demo mode, always allow forecast
  if (isSupabaseDemo) {
    return true;
  }
  
  const entitlements = await getCurrentEntitlements();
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
