import express from "express";
import health from "./routes/health.js";
import me from "./routes/me.js";
import quiz from "./routes/quiz.js";

const app = express();

// CORS headers manually since we don't need the package
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') res.sendStatus(200);
  else next();
});

app.use(express.json());
app.use("/api", health);
app.use("/api", me);
app.use("/api", quiz);

app.listen(5000, "0.0.0.0", () => {
  console.log("API running on 5000");
});