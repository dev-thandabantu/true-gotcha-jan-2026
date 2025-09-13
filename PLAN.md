
# True Gotcha Debate App — Build Plan for Copilot

We are building a proof-of-concept web app for debates with “True Gotcha” mechanics.

**Players:** Brighton and Nick  
**Core experience:** Each player privately chats with their AI Rep before sending arguments into a shared debate arena, where the AI Moderator oversees fairness, detects contradictions, and calls out “true gotchas.”

---

## Goals

### Minimal Viable Game Loop

- Brighton and Nick each chat privately with their Rep.
- They can submit messages into the arena.
- Moderator receives those, adjudicates, and posts replies visible to both.

### Gotcha System (Core Fun)

- Moderator detects contradictions, logical errors, or factual slips.
- Marks them as gotchas with evidence.
- Reps surface this back to their human: “Do you want to Concede or Defend?”
- Choice updates the debate state (points, respect score, etc.).

### Entertaining & Shareable

- Highlight gotcha moments in the arena transcript.
- Potential for exporting “highlight reels” later.

---

## Tech Stack

- **Backend:** Node.js + Express
- **AI Integration:** Official OpenAI Node SDK (`openai`)
- **Frontend:** React + Vite
- **State Management:** In-memory debate state (for POC)

### Data Shape

```js
debateState = {
  debateId,
  players: { A: "Brighton", B: "Nick" },
  messages: [ { role, content, gotcha?, evidence?, scoreDelta? } ],
  claimLog: { A: [], B: [] }, // track arguments for contradiction detection
  scores: { A: 0, B: 0, respectA: 0, respectB: 0 }
}
```

---

## AI Roles

- **Moderator (system prompt):**
  - Neutral, authoritative, detects contradictions, tracks claims, awards gotchas, posts to arena.
- **Rep A (Brighton’s rep):**
  - Loyal assistant. Strategizes with Brighton privately, drafts replies, but must flag contradictions.
- **Rep B (Nick’s rep):**
  - Same as Rep A, but for Nick.

---

## File Structure

```text
true-gotcha/
  server/
    index.js        # Express server, API routes
    prompts.js      # System prompts for Moderator, Rep A, Rep B
    state.js        # In-memory debate state helpers
    .env            # OPENAI_API_KEY
  client/
    src/
      App.jsx
      Lobby.jsx
      PrivateChat.jsx
      DebateChat.jsx
```

---

## Build Steps for Copilot

### 1. Backend

- Scaffold `server/index.js` with Express on port 4000.
- Install deps: `express` `cors` `dotenv` `openai`.
- **Routes:**
  - `GET /api/state` → returns `debateState`.
  - `POST /api/rep/:rep` → sends human’s private message to chosen Rep, returns Rep’s draft reply.
  - `POST /api/send-to-moderator` → sends Rep’s draft to Moderator, Moderator adjudicates, appends to state.
- Store state in memory (one debate instance is fine).

### 2. Prompts

- `prompts.js`: export system strings for Moderator, Rep A, Rep B.
- Moderator prompt must instruct:
  - track claims per player
  - detect contradictions
  - output JSON with `{arenaPost, gotcha, evidence, scoreDelta}`

### 3. Frontend

- Scaffold React app with Vite.
- **Components:**
  - **Lobby:** player picks side (Brighton=Rep A, Nick=Rep B)
  - **PrivateChat:** chat with Rep. Has “Send to Debate” button.
  - **DebateChat:** displays shared arena. Polls `/api/state` every 2s. Highlights gotchas.

### 4. Gotcha Flow

- Moderator detects contradiction.
- State updated with gotcha flag.
- PrivateChat for that human shows modal: “Gotcha detected: Concede or Defend?”.
- Human choice sent back to `/api/send-to-moderator`.
- State updated with new scores, respect points, etc.

### 5. UX Polish

- Arena transcript styled like group chat.
- Gotcha messages highlighted in red or with ⚡ emoji (no tacky stuff though — perhaps consider lucide).
- Respect points shown next to names.

---

## Deliverables

Running local app where Brighton and Nick (two browser tabs) can:

- Pick sides
- Chat privately with their Reps
- Send arguments to arena
- Experience first “True Gotcha” concessions/defenses

---

## @workspace Copilot, your job is to:

- Scaffold code incrementally
- Assume the role of a seasoned expert in everything you do
- Use the official OpenAI SDK, no axios
- Keep code runnable at each stage
- Write small, clean commits
- Auto-generate simple test cases where useful
- Suggest improvements if contradictions in design arise