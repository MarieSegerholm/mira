import { Router } from "express";
import { requireSupabaseUser } from "../middleware/authSupabase.js";

const r = Router();

r.get("/me", requireSupabaseUser, (req, res) => {
  res.json({ ok: true, user: (req as any).user });
});

export default r;