# Statsful 🤖📊

> Answer questions about yourself. See how you compare to everyone else — backed by real data.

**[Live Demo](https://statsful.vercel.app)**

---

## What is Statsful?

Statsful is an interactive quiz platform where users answer personal questions and instantly see how their answers compare to real survey data from trusted organisations like **Gallup**, **Pew Research**, **CDC**, and **YouGov**.

No right or wrong answers — just honest responses and real statistics.

---

## How it works

1. **Pick a quiz** — browse topics across lifestyle, health, relationships, technology, work, and food
2. **Answer honestly** — 5 personal questions per quiz
3. **See where you stand** — real verified data shows how you compare to others
4. **Get your AI summary** — a personalised insight based on your full set of answers

---

## Features

- ✅ Real, verified statistics from trusted sources (Gallup, Pew Research, CDC, YouGov, APA, Ipsos, Bankrate)
- ✅ AI-powered quiz generator — generate a quiz on any topic using real web data
- ✅ AI personalised summary — non-judgmental, objective insights at the end of each quiz
- ✅ 39+ hand-curated quizzes across 6 categories
- ✅ Every statistic is cited with a real, publicly accessible source

---

## Tech Stack

### Frontend
- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- Deployed on [Vercel](https://vercel.com/)

### Backend
- [FastAPI](https://fastapi.tiangolo.com/) (Python)
- [OpenAI API](https://openai.com/) — quiz generation + AI summary
- [Tavily API](https://tavily.com/) — real-time web search for verified statistics
- Deployed on [Railway](https://railway.app/)

---

## Project Structure

```
statsful/
├── frontend/          # Vite + React + TypeScript
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── ...
├── backend/           # FastAPI
│   ├── main.py
│   ├── ai.py          # OpenAI + Tavily logic
│   ├── quiz.py
│   └── data/
│       └── quizzes.json
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- Python 3.11+

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file in the `backend` folder:

```
OPENAI_API_KEY=your_openai_api_key
TAVILY_API_KEY=your_tavily_api_key
```

Then run:

```bash
uvicorn main:app --reload
```

---

## Data Integrity

Every statistic on Statsful is:
- Sourced from a real, publicly accessible survey
- Cited with the original URL
- Verified before publishing

No invented or estimated statistics — every number comes directly from a reputable source.

---

## Roadmap

- [ ] User accounts and saved results
- [ ] Community voting system — compare to real Statsful users over time
- [ ] Weekly featured quiz
- [ ] Deep Dive format — in-depth quizzes from a single authoritative study
- [ ] Social sharing — shareable result cards
- [ ] UK and global data expansion

---

## Built by

**Wayne** — Founder & Full Stack Developer  
Currently participating in the **2026 Peter Farrell Cup**, UNSW's most prestigious startup pitch competition.

---

## License

MIT
