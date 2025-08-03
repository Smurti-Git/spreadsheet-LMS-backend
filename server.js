const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Your updated Google Apps Script Web App URL
const googleScriptUrl = 'https://script.google.com/macros/s/AKfycbw2YFAYCCIg4al-yELv76jfJSjbiouLFr6RLxUu7ZNzb-hRoyFRMAkURI-fMp0xKZ0u/exec';

// Proxy for submitting data (upload summary)
app.post('/proxy', async (req, res) => {
  try {
    console.log("Proxy /proxy received payload:", req.body);

    const response = await fetch(googleScriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body)
    });

    const text = await response.text();
    console.log("Response from Apps Script (proxy):", response.status, text);

    res.status(response.status).send(text);
  } catch (error) {
    console.error("Proxy /proxy error:", error);
    res.status(500).send("Error proxying request");
  }
});

// Proxy for fetching leaderboard data
app.post('/proxy-get', async (req, res) => {
  try {
    console.log("Proxy /proxy-get received payload:", req.body);

    // Payload to request data
    const payload = { action: "get", sheet: req.body.sheet };

    const response = await fetch(googleScriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const text = await response.text();
    console.log("Response from Apps Script (proxy-get):", response.status, text);

    // Try parsing as JSON
    try {
      const json = JSON.parse(text);
      res.json(json);
    } catch (parseErr) {
      console.error("Failed to parse JSON:", parseErr);
      res.status(response.status).send(text);
    }
  } catch (error) {
    console.error("Proxy /proxy-get error:", error);
    res.status(500).send("Error fetching data");
  }
});

app.listen(3000, () => {
  console.log('Proxy server running at http://localhost:3000');
});
