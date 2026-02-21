const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const router = express.Router();

router.post('/', async (req, res) => {
  const { destination, startDate, numberOfDays, budget, interests, travelStyle } = req.body;

  if (!destination || !startDate || !interests?.length) {
    return res.status(400).json({ error: "Missing required travel details." });
  }

  const prompt = `
Create a detailed ${numberOfDays}-day travel itinerary for ${destination}, starting ${startDate}.
Include:
- 4–6 activities per day with time and short description
- 3 pro travel tips at the end
Preferences:
- Budget: ₹${budget}
- Interests: ${interests.join(', ')}
- Travel Style: ${travelStyle}
Output in plain text format with:
Day 1: Title
9:00 AM - Activity description
...and so on
Then "Pro Tips:" followed by 3 tips.
  `;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`
      },
      body: JSON.stringify({
        model: process.env.LLM_MODEL || "stepfun/step-3.5-flash:free",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.8,
        max_tokens: 3000
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("LLM Error:", errorText);
      return res.status(500).json({ error: "Failed to generate itinerary." });
    }

    const data = await response.json();
    const itinerary = data.choices?.[0]?.message?.content || "Itinerary not available.";

    res.json({ itinerary });
  } catch (error) {
    console.error("Server Error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

module.exports = router;
