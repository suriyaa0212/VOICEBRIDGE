require('dotenv').config();
const axios = require('axios');

const GEMINI_KEY = 'AIzaSyCc8eZ6h8Ioq3ngMH72Qxc4OD3lRknpV9s';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`;

exports.chat = async (req, res) => {
  const { messages, systemPrompt } = req.body;
  try {
    const contents = [];
    if (messages && messages.length > 0) {
      messages.slice(-12).forEach(m => {
        if (m.role === 'user' || m.role === 'ai') {
          contents.push({
            role: m.role === 'ai' ? 'model' : 'user',
            parts: [{ text: String(m.text || '') }]
          });
        }
      });
    }
    if (contents.length === 0) {
      return res.status(400).json({ message: 'No messages' });
    }
    const body = {
      contents,
      generationConfig: {
        temperature: 0.8, topK: 40, topP: 0.95, maxOutputTokens: 2048
      }
    };
    if (systemPrompt) {
      body.systemInstruction = { parts: [{ text: String(systemPrompt) }] };
    }
    const { data } = await axios.post(GEMINI_URL, body, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 30000
    });
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return res.status(500).json({ message: 'Empty response from Gemini' });
    console.log('✅ Gemini OK');
    res.json({ text });
  } catch(e) {
    console.error('❌ Gemini error:', e.response?.data || e.message);
    res.status(500).json({ message: e.response?.data?.error?.message || e.message });
  }
};