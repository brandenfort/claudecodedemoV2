const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

app.post('/api/motivate', async (req, res) => {
  const { habitName, streak } = req.body;
  if (!habitName) {
    return res.status(400).json({ error: 'habitName is required' });
  }

  try {
    const streakText = streak > 1 ? `They're on a ${streak}-day streak!` : `It's their first day!`;
    const message = await client.messages.create({
      model: 'claude-opus-4-8',
      max_tokens: 64,
      messages: [{
        role: 'user',
        content: `Give a short, enthusiastic motivational message (under 20 words, no quotes) for someone who just completed their "${habitName}" habit. ${streakText}`
      }]
    });

    const text = message.content.find(b => b.type === 'text')?.text?.trim() || '';
    res.json({ message: text });
  } catch (err) {
    console.error('Anthropic API error:', err.message);
    res.status(500).json({ error: 'Failed to generate message' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Daily Wins running at http://localhost:${PORT}`));
