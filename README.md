# ResumeAI — v2.0

AI-powered career toolkit built with **React**, **Node.js/Express**, **MongoDB**, and **Anthropic Claude**.

---

## Features

### Auth
- JWT-based register / login / session persistence
- Protected routes, rate limiting

### Tools
| Tool | Description |
|------|-------------|
| Resume Analyzer | Scores (overall, clarity, ATS, job match), strengths, improvements, skills, action items |
| Cover Letter Generator | Tailored letter with tone selection, highlights, personalization tips |
| LinkedIn Optimizer | Headline, About section, skills, SEO keywords, profile tips, SEO score |
| History | All past analyses saved per user, deletable |

---

## Project Structure

```
resume-analyzer/
├── server/
│   ├── index.js               # Express app + MongoDB connect
│   ├── models/
│   │   ├── User.js            # User model (bcrypt hashed passwords)
│   │   └── History.js         # Saved analysis history
│   ├── middleware/
│   │   └── auth.js            # JWT middleware
│   ├── routes/
│   │   ├── auth.js            # POST /register, POST /login, GET /me
│   │   ├── resume.js          # POST /parse-file, POST /analyze
│   │   ├── coverLetter.js     # POST /cover-letter
│   │   ├── linkedin.js        # POST /linkedin
│   │   └── history.js         # GET /history, DELETE /history/:id
│   └── package.json
└── client/
    ├── src/
    │   ├── App.js             # Router + protected routes
    │   ├── context/AuthContext.js
    │   ├── hooks/useStream.js # SSE streaming hook
    │   ├── components/
    │   │   ├── Layout.js      # Sidebar nav
    │   │   └── ScoreCard.js
    │   └── pages/
    │       ├── AuthPage.js
    │       ├── DashboardPage.js
    │       ├── AnalyzePage.js
    │       ├── CoverLetterPage.js
    │       ├── LinkedInPage.js
    │       └── HistoryPage.js
    └── package.json
```

---

## Setup

### Prerequisites
- Node.js 18+
- MongoDB (local: `brew install mongodb-community` or use MongoDB Atlas free tier)

### 1. Install dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Configure environment

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:
```
ANTHROPIC_API_KEY=sk-ant-...        # https://console.anthropic.com
MONGODB_URI=mongodb://localhost:27017/resume-analyzer
JWT_SECRET=some-long-random-string
PORT=5000
```

### 3. Run

```bash
# Terminal 1 — backend
cd server && npm run dev

# Terminal 2 — frontend
cd client && npm start
```

Open **http://localhost:3000**

---

## API Reference

All AI endpoints return **Server-Sent Events**:
- `{ type: "delta", text: "..." }` — streaming chunk
- `{ type: "done", result: { ... } }` — final JSON
- `{ type: "error", message: "..." }` — error

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register |
| POST | `/api/auth/login` | — | Login |
| GET | `/api/auth/me` | ✓ | Current user |
| POST | `/api/resume/parse-file` | — | Extract text from PDF/TXT |
| POST | `/api/resume/analyze` | ✓ | Analyze resume (SSE) |
| POST | `/api/cover-letter` | ✓ | Generate cover letter (SSE) |
| POST | `/api/linkedin` | ✓ | Optimize LinkedIn (SSE) |
| GET | `/api/history` | ✓ | Get user history |
| DELETE | `/api/history/:id` | ✓ | Delete history item |

---

## Using MongoDB Atlas (Cloud, Free)

1. Go to https://www.mongodb.com/atlas
2. Create a free cluster
3. Get your connection string and set it as `MONGODB_URI` in `.env`
