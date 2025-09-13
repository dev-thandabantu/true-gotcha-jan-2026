
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { debateState, getDebateState, updateDebateState } = require('./state');
const prompts = require('./prompts');

const { OpenAI } = require('openai');

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// GET /api/state — returns current debate state
app.get('/api/state', (req, res) => {
	res.json(getDebateState());
});


// POST /api/rep/:rep — send human's private message to chosen Rep, returns Rep's draft reply
app.post('/api/rep/:rep', async (req, res) => {
	const { rep } = req.params; // 'A' or 'B'
	const { message } = req.body;
	let prompt;
	if (rep === 'A') prompt = prompts.repAPrompt;
	else if (rep === 'B') prompt = prompts.repBPrompt;
	else return res.status(400).json({ error: 'Invalid rep' });

	try {
		const completion = await openai.chat.completions.create({
			model: 'gpt-3.5-turbo',
			messages: [
				{ role: 'system', content: prompt },
				{ role: 'user', content: message }
			]
		});
		const draft = completion.choices[0].message.content;
		// Optionally, update claimLog here
		res.json({ draft });
	} catch (err) {
		res.status(500).json({ error: 'OpenAI error', details: err.message });
	}
});


// POST /api/send-to-moderator — send Rep's draft to Moderator, adjudicate, append to state
app.post('/api/send-to-moderator', async (req, res) => {
	const { rep, draft } = req.body; // rep: 'A' or 'B', draft: string
	if (!rep || !draft) return res.status(400).json({ error: 'Missing rep or draft' });

	try {
		const completion = await openai.chat.completions.create({
			model: 'gpt-3.5-turbo',
			messages: [
				{ role: 'system', content: prompts.moderatorPrompt },
				// Optionally, add previous messages for context
				{ role: 'user', content: draft }
			]
		});
		const modResponse = completion.choices[0].message.content;
		let parsed;
		try {
			parsed = JSON.parse(modResponse);
		} catch {
			return res.status(500).json({ error: 'Moderator did not return valid JSON', raw: modResponse });
		}

		// Update state
		updateDebateState(state => {
			state.messages.push({
				role: rep,
				content: draft,
				gotcha: parsed.gotcha || false,
				evidence: parsed.evidence || null,
				scoreDelta: parsed.scoreDelta || 0
			});
			// Update scores if needed
			if (parsed.scoreDelta) {
				state.scores[rep] += parsed.scoreDelta;
			}
		});

		res.json({ arenaPost: parsed.arenaPost, gotcha: parsed.gotcha, evidence: parsed.evidence, scoreDelta: parsed.scoreDelta });
	} catch (err) {
		res.status(500).json({ error: 'OpenAI error', details: err.message });
	}
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
	console.log(`Server running on port ${PORT}`);
});
