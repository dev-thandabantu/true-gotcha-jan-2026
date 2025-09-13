
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { debateState, getDebateState, updateDebateState } = require('./state');
const prompts = require('./prompts');
const { OpenAIApi, Configuration } = require('openai');

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAIApi(new Configuration({ apiKey: process.env.OPENAI_API_KEY }));

// GET /api/state — returns current debate state
app.get('/api/state', (req, res) => {
	res.json(getDebateState());
});

// POST /api/rep/:rep — send human's private message to chosen Rep, returns Rep's draft reply
app.post('/api/rep/:rep', async (req, res) => {
	// TODO: Implement Rep logic with OpenAI
	res.json({ draft: 'Rep draft reply (to be implemented)' });
});

// POST /api/send-to-moderator — send Rep's draft to Moderator, adjudicate, append to state
app.post('/api/send-to-moderator', async (req, res) => {
	// TODO: Implement Moderator logic with OpenAI
	res.json({ result: 'Moderator adjudication (to be implemented)' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
	console.log(`Server running on port ${PORT}`);
});
