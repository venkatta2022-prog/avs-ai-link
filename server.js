require("dotenv").config();

const express = require("express");
const app = express();

app.use(express.json({ limit: "20mb" }));
app.use(express.static("public"));

const PORT = process.env.PORT || 3000;
const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

async function geminiGenerate(parts) {
  if (!process.env.GEMINI_API_KEY) {
    const error = new Error("GEMINI_API_KEY is not configured");
    error.status = 500;
    throw error;
  }

  const response = await fetch(`${GEMINI_URL}?key=${process.env.GEMINI_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ role: "user", parts }] }),
  });

  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.error?.message || `Gemini returned HTTP ${response.status}`);
  }

  return body.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("") ||
    "I could not generate a response.";
}

app.post("/api/chat", async (req, res) => {
  try {
    const message = String(req.body.message || "").trim();
    if (!message) return res.status(400).json({ error: "Message is required" });
    const text = await geminiGenerate([{ text: message }]);
    res.json({ text });
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
});

app.post("/api/analyze", async (req, res) => {
  try {
    const { kind, mimeType, data } = req.body;
    if (!["image", "video"].includes(kind) || !mimeType || !data) {
      return res.status(400).json({ error: "kind, mimeType, and base64 data are required" });
    }

    const prompt = kind === "image"
      ? "Describe this image in detail. Identify important objects, text, people, and actions."
      : "Analyze this video frame or clip. Summarize the scene, actions, objects, and context.";

    const text = await geminiGenerate([
      { text: prompt },
      { inlineData: { mimeType, data } },
    ]);
    res.json({ text });
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
});

app.post("/api/search", async (req, res) => {
  try {
    const query = String(req.body.query || "").trim();
    if (!query) return res.status(400).json({ error: "Query is required" });
    if (!process.env.GOOGLE_API_KEY || !process.env.GOOGLE_CX) {
      return res.status(500).json({ error: "Google Custom Search is not configured" });
    }

    const params = new URLSearchParams({
      key: process.env.GOOGLE_API_KEY,
      cx: process.env.GOOGLE_CX,
      q: query,
      num: "5",
    });
    const response = await fetch(`https://www.googleapis.com/customsearch/v1?${params}`);
    const body = await response.json();
    if (!response.ok) {
      throw new Error(body.error?.message || "Google Search request failed");
    }

    res.json({
      items: (body.items || []).map((item) => ({
        title: item.title,
        link: item.link,
        snippet: item.snippet,
      })),
    });
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`THE AV'S AI LINK running at http://localhost:${PORT}`);
});
