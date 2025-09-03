import express from "express";
import health from "./routes/health.js";
import me from "./routes/me.js";
import quiz from "./routes/quiz.js";

const app = express();

// CORS headers with secure origin checking
app.use((req, res, next) => {
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:5000,https://localhost:5000').split(',').map(s => s.trim());
  const origin = req.headers.origin;
  
  // Allow requests with no origin (like mobile apps or curl) in development only
  if (!origin && process.env.NODE_ENV === 'development') {
    res.header('Access-Control-Allow-Origin', '*');
  } else if (origin && allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
  }
  
  res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Credentials', 'true');
  
  if (req.method === 'OPTIONS') res.sendStatus(200);
  else next();
});

app.use(express.json({ limit: '2mb' })); // Add request size limit for security
app.use("/api", health);
app.use("/api", me);
app.use("/api", quiz);

// Global error handler
app.use((err: any, req: any, res: any, next: any) => {
  console.error('Server error:', err);
  
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON format' });
  }
  
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body too large' });
  }
  
  // Default error response
  res.status(err.status || 500).json({ 
    error: err.message || 'Internal server error' 
  });
});

// Handle 404 for unknown routes
app.use('*', (req: any, res: any) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(5000, "0.0.0.0", () => {
  console.log("API running on 5000");
});