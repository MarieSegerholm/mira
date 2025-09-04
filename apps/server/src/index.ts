import express from "express";
import health from "./routes/health.js";
import me from "./routes/me.js";
import quiz from "./routes/quiz.js";

const app = express();

// Secure CORS configuration for production
app.use((req, res, next) => {
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);
  
  const origin = req.headers.origin;
  
  // Only allow requests from allowed origins or same-origin requests (no origin header)
  if (!origin || allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin || '*');
  }
  
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.header('Access-Control-Allow-Credentials', 'true');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

app.use(express.json());
app.use("/api", health);
app.use("/api", me);
app.use("/api", quiz);

app.listen(5000, "0.0.0.0", () => {
  console.log("API running on 5000");
});