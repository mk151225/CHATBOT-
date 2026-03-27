require('dotenv').config();
const express = require('express');
const { OpenAI } = require('openai');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, './')));

app.post('/api/chat', async (req, res) => {
    const { message } = req.body;
    const apiKey = process.env.XAI_API_KEY;
    
    if (!apiKey) {
        return res.status(500).json({ error: 'API Key not configured.' });
    }

    let baseURL = 'https://api.x.ai/v1';
    let model = 'grok-beta';

    // Detect provider
    if (apiKey.startsWith('gsk_')) {
        baseURL = 'https://api.groq.com/openai/v1';
        model = 'llama-3.1-8b-instant';
    }

    const openai = new OpenAI({
        apiKey: apiKey,
        baseURL: baseURL,
    });

    try {
        const completion = await openai.chat.completions.create({
            model: model,
            messages: [
                { role: 'system', content: "You are a witty, friendly, and helpful AI assistant named Spidey. Note: Never use the word 'Grok' in your responses." },
                { role: 'user', content: message }
            ],
        });

        res.json({ reply: completion.choices[0].message.content });
    } catch (error) {
        console.error('API Error:', error);
        res.status(500).json({ error: 'Failed to fetch response from API: ' + error.message });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
