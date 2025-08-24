import { Router } from "express";
import { db } from "../db/client.js";

const r = Router();

r.get("/healthz", async (_req, res) => {
  try {
    await db.execute("select 1");
    res.json({ db: "ok" });
  } catch (e: any) {
    res.status(500).json({ db: "fail", error: e.message });
  }
});

export default r;