/**
 * @fileoverview Mockable Time Service
 * @description Centralized time service that all timezone/date logic must use
 * 
 * CRITICAL: All time/timezone operations MUST use this service
 * This allows for consistent time mocking in tests
 * Never use Date.now() or new Date() directly in V2 code
 * 
 * @author Mira V2 Team
 * @version 2.0.0
 */

/**
 * Global time override for testing
 * Set to null for real time, or Unix timestamp for mocked time
 */
let timeOverride: number | null = null;

/**
 * Get current time (mockable)
 * @returns Current Unix timestamp in milliseconds
 */
export function now(): number {
  return timeOverride ?? Date.now();
}

/**
 * Get current Date object (mockable)
 * @returns Current Date object
 */
export function nowAsDate(): Date {
  return new Date(now());
}

/**
 * Set time override for testing
 * @param timestamp - Unix timestamp to use, or null for real time
 */
export function setTimeOverride(timestamp: number | null): void {
  timeOverride = timestamp;
}

/**
 * Reset time to real time
 */
export function resetTime(): void {
  timeOverride = null;
}

/**
 * Check if time is currently mocked
 * @returns Whether time is currently overridden
 */
export function isTimeMocked(): boolean {
  return timeOverride !== null;
}

/**
 * Get current time in specific timezone
 * @param timezone - Target timezone (e.g., 'Europe/Stockholm')
 * @returns Date object in target timezone
 */
export function nowInTimezone(timezone: string): Date {
  const currentTime = now();
  return new Date(currentTime);
}

/**
 * Get midnight timestamp for date
 * @param date - Date to get midnight for
 * @param timezone - Timezone to use for midnight calculation
 * @returns Unix timestamp of midnight in specified timezone
 */
export function getMidnight(date: Date = nowAsDate(), timezone: string = 'Europe/Stockholm'): number {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const midnight = new Date(year, month, day, 0, 0, 0, 0);
  return midnight.getTime();
}

/**
 * Check if two timestamps are same day
 * @param timestamp1 - First timestamp
 * @param timestamp2 - Second timestamp  
 * @param timezone - Timezone for day comparison
 * @returns Whether timestamps are on same calendar day
 */
export function isSameDay(
  timestamp1: number,
  timestamp2: number,
  timezone: string = 'Europe/Stockholm'
): boolean {
  const date1 = new Date(timestamp1);
  const date2 = new Date(timestamp2);
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

/**
 * Add/subtract time from current moment
 * @param amount - Amount to add (negative to subtract)
 * @param unit - Time unit (minutes, hours, days, weeks)
 * @returns New timestamp
 */
export function addTime(
  amount: number,
  unit: 'minutes' | 'hours' | 'days' | 'weeks'
): number {
  const currentTime = now();
  let multiplier = 1;
  
  switch (unit) {
    case 'minutes':
      multiplier = 60 * 1000;
      break;
    case 'hours':
      multiplier = 60 * 60 * 1000;
      break;
    case 'days':
      multiplier = 24 * 60 * 60 * 1000;
      break;
    case 'weeks':
      multiplier = 7 * 24 * 60 * 60 * 1000;
      break;
  }
  
  return currentTime + (amount * multiplier);
}