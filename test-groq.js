
import dotenv from 'dotenv';
dotenv.config();

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

console.log('Testing Groq API Key:', GROQ_API_KEY ? 'Present' : 'Missing');

async function testGroq() {
    try {
        const response = await fetch(GROQ_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${GROQ_API_KEY}`
            },
            body: JSON.stringify({
                model: 'llama-3.1-8b-instant',
                messages: [{ role: 'user', content: 'Hello' }],
                max_tokens: 10
            })
        });

        const data = await response.json();
        if (response.ok) {
            console.log('Success:', data.choices[0].message.content);
        } else {
            console.error('Error:', response.status, data);
        }
    } catch (error) {
        console.error('Request Failed:', error);
    }
}

testGroq();
