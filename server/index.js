
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { debateState, getDebateState, updateDebateState } = require('./state');
const prompts = require('./prompts');

const { OpenAI } = require('openai');

// Validate OpenAI API key on startup
if (!process.env.OPENAI_API_KEY) {
	console.error('ERROR: OPENAI_API_KEY environment variable is required');
	process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Rate limiting middleware (simple in-memory)
const rateLimits = new Map();
const rateLimit = (maxRequests = 10, windowMs = 60000) => (req, res, next) => {
	const key = req.ip || 'anonymous';
	const now = Date.now();
	const userRequests = rateLimits.get(key) || [];
	const validRequests = userRequests.filter(time => now - time < windowMs);
	
	if (validRequests.length >= maxRequests) {
		return res.status(429).json({ error: 'Too many requests' });
	}
	
	validRequests.push(now);
	rateLimits.set(key, validRequests);
	next();
};

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// GET /api/state — returns current debate state
app.get('/api/state', (req, res) => {
	res.json(getDebateState());
});

// POST /api/reset — resets the debate state for a new debate
app.post('/api/reset', (req, res) => {
	const { resetDebateState } = require('./state');
	resetDebateState();
	res.json({ success: true, message: 'Debate state reset' });
});

// POST /api/rep/:rep — send human's private message to chosen Rep, returns Rep's draft reply
app.post('/api/rep/:rep', rateLimit(5, 60000), async (req, res) => {
	const { rep } = req.params; // 'A' or 'B'
	const { message, topic } = req.body;
	
	// Input validation
	if (!message || typeof message !== 'string' || message.trim().length === 0) {
		return res.status(400).json({ error: 'Message is required' });
	}
	if (message.length > 2000) {
		return res.status(400).json({ error: 'Message too long (max 2000 characters)' });
	}
	
	let prompt;
	if (rep === 'A') prompt = prompts.repAPrompt;
	else if (rep === 'B') prompt = prompts.repBPrompt;
	else return res.status(400).json({ error: 'Invalid rep' });

	// Get current debate state for context
	const state = getDebateState();
	
	// Build context message with debate state
	let contextMessage = `CURRENT DEBATE CONTEXT:

TOPIC: ${topic || 'No topic specified yet'}

YOUR SIDE: ${rep === 'A' ? 'Brighton (Rep A)' : 'Nick (Rep B)'}
OPPONENT: ${rep === 'A' ? 'Nick (Rep B)' : 'Brighton (Rep A)'}

CURRENT SCORES:
- Brighton: ${state.scores.A || 0} points, ${state.scores.respectA || 0} respect
- Nick: ${state.scores.B || 0} points, ${state.scores.respectB || 0} respect

DEBATE HISTORY (most recent first):`;

	// Add recent debate messages for context (last 5 messages)
	const recentMessages = state.messages.slice(-5);
	if (recentMessages.length === 0) {
		contextMessage += "\n- No debate messages yet. This is the start of the debate.";
	} else {
		recentMessages.reverse().forEach((msg, index) => {
			const speaker = msg.role === 'A' ? 'Brighton' : msg.role === 'B' ? 'Nick' : 'Moderator';
			contextMessage += `\n- ${speaker}: ${msg.content.substring(0, 200)}${msg.content.length > 200 ? '...' : ''}`;
		});
	}

	contextMessage += `\n\nHUMAN'S MESSAGE TO YOU:\n${message}`;

	try {
		const completion = await openai.chat.completions.create({
			model: 'gpt-3.5-turbo',
			messages: [
				{ role: 'system', content: prompt },
				{ role: 'user', content: contextMessage }
			]
		});
		const draft = completion.choices[0].message.content;
		res.json({ draft });
	} catch (err) {
		res.status(500).json({ error: 'OpenAI error', details: err.message });
	}
});


// POST /api/send-to-moderator — send Rep's draft to Moderator, adjudicate, append to state
app.post('/api/send-to-moderator', rateLimit(3, 60000), async (req, res) => {
	const { rep, draft } = req.body; // rep: 'A' or 'B', draft: string
	
	// Input validation
	if (!rep || !draft) return res.status(400).json({ error: 'Missing rep or draft' });
	if (!['A', 'B'].includes(rep)) return res.status(400).json({ error: 'Invalid rep' });
	if (typeof draft !== 'string' || draft.trim().length === 0) {
		return res.status(400).json({ error: 'Draft is required' });
	}
	if (draft.length > 5000) {
		return res.status(400).json({ error: 'Draft too long (max 5000 characters)' });
	}

	try {
		// Get debate context for moderator
		const currentState = getDebateState();
		const contextMessages = currentState.messages.slice(-5).map(msg => 
			`${msg.role === 'A' ? currentState.players.A : currentState.players.B}: ${msg.content}`
		).join('\n');
		
		const fullPrompt = prompts.moderatorPrompt + (contextMessages ? `\n\nRecent debate context:\n${contextMessages}` : '');
		
		const completion = await openai.chat.completions.create({
			model: 'gpt-3.5-turbo',
			messages: [
				{ role: 'system', content: fullPrompt },
				{ role: 'user', content: `New argument from ${rep}: ${draft}` }
			]
		});
		const modResponse = completion.choices[0].message.content;
		console.log('Raw moderator response:', modResponse);
		let parsed;
		try {
			parsed = JSON.parse(modResponse);
			console.log('Parsed moderator JSON:', parsed);
		} catch (parseError) {
			console.log('JSON parse error:', parseError.message);
			return res.status(500).json({ error: 'Moderator did not return valid JSON', raw: modResponse });
		}

		// Update state with both player message and moderator response
		updateDebateState(state => {
			// Add player message
			state.messages.push({
				role: rep,
				content: draft,
				gotcha: parsed.gotcha || false,
				evidence: parsed.evidence || null,
				scoreDelta: parsed.scoreDelta || 0
			});
			
			// Add moderator response if provided
			if (parsed.arenaPost && parsed.arenaPost.trim()) {
				state.messages.push({
					role: 'Moderator',
					content: parsed.arenaPost,
					gotcha: false,
					evidence: null,
					scoreDelta: 0
				});
			}
			
			// Update scores if needed (check for any non-zero scoreDelta including negatives)
			if (parsed.scoreDelta !== undefined && parsed.scoreDelta !== null && parsed.scoreDelta !== 0) {
				state.scores[rep] = (state.scores[rep] || 0) + parsed.scoreDelta;
				console.log(`Score update: ${rep} received ${parsed.scoreDelta}, new score: ${state.scores[rep]}`);
			}
			
			// Update claim log for tracking
			if (!state.claimLog[rep]) state.claimLog[rep] = [];
			state.claimLog[rep].push({
				turn: state.messages.length,
				content: draft,
				timestamp: new Date().toISOString()
			});
		});

		res.json({ 
			success: true,
			moderatorPost: parsed.arenaPost, 
			gotcha: parsed.gotcha, 
			evidence: parsed.evidence, 
			scoreDelta: parsed.scoreDelta 
		});
	} catch (err) {
		res.status(500).json({ error: 'OpenAI error', details: err.message });
	}
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
	console.log(`Server running on port ${PORT}`);
});
