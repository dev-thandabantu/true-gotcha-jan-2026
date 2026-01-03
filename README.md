# ⚖️ True Gotcha Debate App

**Prepare for battle. The Truth is the only weapon that matters.**

True Gotcha is an AI-powered debate platform where two players face off in a high-stakes arena, supported by AI Representatives and judged by a ruthless AI Moderator. The system automatically detects contradictions, logical fallacies, and factual errors—awarding "GOTCHA!" points to the sharpest debater.

![Status](https://img.shields.io/badge/Status-Beta-blue) ![License](https://img.shields.io/badge/License-MIT-green)

## 🚀 Features

- **The Arena**: A shared debate space with a premium "sci-fi gladiator" aesthetic.
- **Ruthless AI Moderator**: An aggressive referee that calls out hypocrisy and weak arguments in real-time.
- **War Room (Private Chat)**: Strategize privately with your AI Representative (Rep A or Rep B) to draft the perfect argument.
- **Gotcha System**:
    - **Automatic Detection**: The moderator scans every message for contradictions.
    - **The Challenge**: A dedicated button to explicitly request a ruling on the opponent's last point.
- **Scoring**: Earn points for strong arguments; lose points (and Respect) for getting "Gotcha'd".

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS (v4)
- **Backend**: Node.js, Express
- **AI**: OpenAI API (GPT-4/3.5-turbo)
- **State Management**: In-memory (POC phase)

## 📦 Installation & Setup

### Prerequisites
- Node.js (v18+)
- OpenAI API Key

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/true-gotcha.git
cd true-gotcha
```

### 2. Install Dependencies
You need to install dependencies for the root, client, and server.

```bash
# Root (for concurrency)
npm install

# Client
cd client
npm install

# Server
cd ../server
npm install
```

### 3. Configure Environment
Create a `.env` file in the **`server/`** directory:

```env
OPENAI_API_KEY=your_sk_key_here
PORT=3000
```

### 4. Run the App
From the **root** directory, run:

```bash
npm run dev
```
This will start both the backend (port 3000) and frontend (port 5173/5174) simultaneously.

## 🎮 How to Play

1. **Lobby**: Choose your fighter (Player A or Player B) and set the Debate Topic.
2. **War Room**: Chat with your AI Rep to craft your opening statement.
3. **Deploy**: Send your argument to the Arena.
4. **Battle**: Wait for the opponent's turn. If they slip up, the AI Moderator might trigger a **GOTCHA!**
5. **Challenge**: If you think they lied and the mod missed it, hit **REQUEST RULING**.

## 🔮 Future Roadmap
- [ ] User Accounts & History
- [ ] Multiplayer (WebSocket) support for remote play
- [ ] Custom AI Personas
- [ ] Voice Mode
