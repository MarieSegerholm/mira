import type { Request, Response, NextFunction } from "express";

// Simplified auth - just pass through for now
export async function requireSupabaseUser(req: Request, res: Response, next: NextFunction) {
  // For now, we'll trust the frontend auth and just return a mock user
  (req as any).user = { id: "user123", email: "test@example.com" };
  next();
}