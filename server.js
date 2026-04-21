import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const API_KEY = process.env.GEMINI_API_KEY;

async function callGemini(prompt) {
const response = await fetch(
  `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: prompt }],
        },
      ],
    }),
  }
);

  const data = await response.json();

  console.log("Gemini Response:", data);

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    throw new Error(data?.error?.message || "No response from Gemini");
  }

  return text;
}

//text summarizer route
app.post("/summarize", async (req, res) => {
  try {
    const { text } = req.body;

    const result = await callGemini(
      `Summarize this text in simple words:\n\n${text}`
    );

    res.json({ result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//AI Reply Generator route
app.post("/reply", async (req, res) => {
  try {
    const { review } = req.body;

    const result = await callGemini(
      `You are a customer support assistant.

Write ONLY ONE short polite reply.

STRICT RULES:
- No bullet points
- No symbols (*, -, >, #)
- No markdown
- No multiple options
- No extra explanation
- Only plain text sentence

Customer message: ${review}`
    );

    res.json({ result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(5000, () => console.log("Server running on port 5000"));