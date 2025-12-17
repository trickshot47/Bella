/**
 * Bella AI Backend Server
 * Proxies requests to Groq API to avoid CORS issues and secure API keys.
 */

import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { Communicate } from '@travisvn/edge-tts';


// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8081;
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

// Request Logger (First middleware)
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    // Only log headers if not a static file to avoid spam
    if (!req.url.match(/\.(css|js|jpg|png|mp4)$/)) {
        console.log('Headers:', JSON.stringify(req.headers, null, 2));
    }
    next();
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(process.cwd()))); // Serve static files from current directory




/**
 * TTS Route: /api/tts
 * Generates speech using Microsoft Edge's online TTS service
 */
app.post('/api/tts', async (req, res) => {
    try {
        const { text, voice } = req.body;

        if (!text) {
            return res.status(400).json({ error: 'Text is required' });
        }

        const targetVoice = voice || 'zh-CN-XiaoyiNeural';
        console.log(`TTS Request: "${text.substring(0, 20)}..." in ${targetVoice}`);

        const communicate = new Communicate(text, targetVoice);

        res.setHeader('Content-Type', 'audio/mpeg');

        // Stream the audio data back to the client
        for await (const chunk of communicate.stream()) {
            if (chunk.type === 'audio') {
                res.write(chunk.data);
            }
        }

        res.end();

    } catch (error) {
        console.error('TTS Generation Error:', error);
        res.status(500).json({ error: 'TTS Generation Failed' });
    }
});

/**
 * Proxy Route: /api/chat
 * Forwards frontend requests to Groq API
 */
app.post('/api/chat', async (req, res) => {
    console.log('Received chat request:', req.body.messages ? req.body.messages.length : 'no messages');

    try {
        if (!GROQ_API_KEY) {
            console.error('Missing GROQ_API_KEY');
            return res.status(500).json({ error: 'Server Authorization Error: Groq API Key is missing.' });
        }

        const { messages, model, temperature, max_tokens } = req.body;

        // Default to LLaMA 3 if not specified
        const targetModel = model || 'llama-3.1-8b-instant';

        console.log(`Forwarding to Groq... Model: ${targetModel}`);

        const apiResponse = await fetch(GROQ_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${GROQ_API_KEY}`
            },
            body: JSON.stringify({
                model: targetModel,
                messages: messages,
                temperature: temperature || 0.7,
                max_tokens: max_tokens || 1024,
                stream: false
            })
        });

        const data = await apiResponse.json();

        if (!apiResponse.ok) {
            console.error('Groq API Error Response:', JSON.stringify(data, null, 2));
            return res.status(apiResponse.status).json({ error: data.error || 'Failed to fetch from Groq' });
        }

        console.log('Groq Response Success. Choices:', data.choices?.length);
        if (data.choices && data.choices.length > 0) {
            console.log('Preview:', data.choices[0].message.content.substring(0, 50));
        }

        res.json(data);

    } catch (error) {
        console.error('Proxy Server Error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`\n---------------------------------------`);
    console.log(` Bella AI Backend Running`);
    console.log(` Url: http://localhost:${PORT}`);
    console.log(` Mode: Backend Proxy Active`);
    console.log(`---------------------------------------\n`);
});
