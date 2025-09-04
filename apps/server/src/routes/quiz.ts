import { Router } from "express";

const r = Router();

// Simple quiz questions for ADHD coaching
const quizQuestions = [
  {
    id: 1,
    question: "Hur känns dina energinivåer just nu?",
    options: ["Mycket låg", "Låg", "Normal", "Hög", "Mycket hög"],
    type: "energy"
  },
  {
    id: 2, 
    question: "Hur väl kan du fokusera idag?",
    options: ["Mycket svårt", "Svårt", "Okej", "Bra", "Mycket bra"],
    type: "focus"
  },
  {
    id: 3,
    question: "Vad behöver du mest hjälp med just nu?",
    options: ["Planering", "Fokus", "Energi", "Motivation", "Struktur"],
    type: "support"
  }
];

r.get("/quiz/questions", (req, res) => {
  res.json(quizQuestions);
});

r.post("/quiz/submit", (req, res) => {
  const answers = req.body.answers;
  
  // Simple coaching response based on answers
  let response = "Tack för dina svar! ";
  
  if (answers.energy <= 2) {
    response += "Jag ser att din energi är låg idag. Låt oss fokusera på små, hanterbara steg. ";
  }
  
  if (answers.focus <= 2) {
    response += "Fokusutmaningar är vanliga med ADHD. Kanske kan vi bryta ner uppgifter i mindre delar? ";
  }
  
  response += "Vad skulle du vilja börja med?";
  
  res.json({ 
    message: response,
    coaching: true,
    suggestions: ["Ta en kort paus", "Gör en enkel uppgift", "Planera nästa steg"]
  });
});

export default r;