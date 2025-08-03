import express from "express";
import cors from "cors";
import fetch from "node-fetch"; // If using Node 18+, global fetch is available

const app = express();

// === Middleware ===
app.use(cors());
app.use(express.json());

// Use PORT provided by host (Render/Heroku) or fallback to 3000
const PORT = process.env.PORT || 3000;

// Replace with your deployed Google Apps Script URL
const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbw2YFAYCCIg4al-yELv76jfJSjbiouLFr6RLxUu7ZNzb-hRoyFRMAkURI-fMp0xKZ0u/exec";

// Health check route (optional)
app.get("/", (req, res) => {
  res.send("LMS Proxy API is running ✅");
});

// ====== POST: Push summary to Google Sheet ======
app.post("/proxy", async (req, res) => {
  try {
    console.log("[/proxy] Incoming payload:", req.body);

    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });

    const text = await response.text();
    console.log("[/proxy] Google Script response:", response.status, text);

    res.status(response.status).send(text);
  } catch (error) {
    console.error("[/proxy] Error:", error);
    res.status(500).json({ error: "Failed to proxy request" });
  }
});

// ====== POST: Fetch leaderboard data ======
app.post("/proxy-get", async (req, res) => {
  try {
    console.log("[/proxy-get] Incoming payload:", req.body);

    const payload = { action: "get", sheet: req.body.sheet };

    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const text = await response.text();
    console.log("[/proxy-get] Google Script response:", response.status, text);

    // Try parsing JSON safely
    try {
      const json = JSON.parse(text);
      res.json(json);
    } catch {
      res.status(response.status).send(text);
    }
  } catch (error) {
    console.error("[/proxy-get] Error:", error);
    res.status(500).json({ error: "Failed to fetch data" });
  }
});

// === Start server ===
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
