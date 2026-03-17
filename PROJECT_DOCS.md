# Aura Creator — Project Documentation

> Complete technical reference: architecture, stack, data flow, tools, and developer guide.

---

## 1. Project Overview

**Aura Creator** is a full-stack AI-powered analytics and chat platform. It combines a React dashboard with an intelligent database assistant that lets users query an SQLite ecommerce database using natural language, generate charts, and visualize ER diagrams — all in real time via streaming responses.

| Property | Value |
|---|---|
| Project Type | AI-powered analytics dashboard + conversational DB assistant |
| Primary Use | Ecommerce data insights via natural language |
| AI Model | Google Gemini 2.0 Flash Lite (with fallback chain) |
| Streaming | Server-Sent Events (SSE) word-by-word streaming |
| Auth | Client-side localStorage session (simulated) |

---

## 2. Project Structure

```
aura-creator/
├── backend/
│   ├── main.py            # FastAPI app — all routes, LangGraph agent, tools
│   ├── init_db.py         # SQLite schema + seed data script
│   ├── ecommerce.db       # SQLite database file
│   ├── .env               # Environment variables (GOOGLE_API_KEY)
│   └── err_log.txt        # Error log
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # Root app, Dashboard, Notifications, Sidebar
│   │   ├── main.jsx       # React entry point
│   │   ├── index.css      # Global styles, animations, scrollbar, chat prose
│   │   ├── components/
│   │   │   └── Message.jsx        # Chat message renderer (markdown, charts, mermaid)
│   │   └── pages/
│   │       ├── Login.jsx          # Animated login/signup page
│   │       └── ChatPage.jsx       # Full-page AI chat with sessions + streaming
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── .venv/                 # Python virtual environment
├── venv/                  # Alternate venv
└── PROJECT_DOCS.md        # This file
```

---

## 3. Technology Stack

### 3.1 Frontend

| Technology | Version | Purpose |
|---|---|---|
| React | 19.2.4 | UI component framework |
| Vite | 8.0.0 | Build tool and dev server |
| Framer Motion | 12.36.0 | Animations — spring physics, layout, gestures |
| Recharts | 3.8.0 | Data visualization (bar, line, area, pie charts) |
| Lucide React | 0.577.0 | Icon library |
| Mermaid | 11.13.0 | ER diagram and flowchart rendering |
| markdown-to-jsx | 9.7.9 | Render AI markdown responses |
| Tailwind CSS | 4.2.1 | Utility CSS (v4 — uses `@import "tailwindcss"`) |
| PostCSS + Autoprefixer | latest | CSS processing pipeline |

> **Note:** Tailwind v4 requires `@import "tailwindcss"` in CSS — NOT the old `@tailwind` directives. All component styles use **inline styles** to avoid Tailwind class conflicts.

### 3.2 Backend

| Technology | Version | Purpose |
|---|---|---|
| Python | 3.10+ | Runtime |
| FastAPI | latest | REST API framework with async support |
| Uvicorn | latest | ASGI server |
| LangChain Core | latest | Tool definitions, message types |
| LangChain Google GenAI | latest | Gemini model integration |
| LangGraph | latest | ReAct agent orchestration |
| SQLite3 | stdlib | Embedded database (no server needed) |
| python-dotenv | latest | `.env` file loading |
| Pydantic | v2 | Request/response validation |

### 3.3 AI / LLM

| Component | Detail |
|---|---|
| Primary Model | `gemini-2.0-flash-lite` — fastest, lowest quota usage |
| Fallback 1 | `gemini-2.0-flash` |
| Fallback 2 | `gemini-2.5-flash` |
| Agent Type | ReAct (Reasoning + Acting) via LangGraph `create_react_agent` |
| API Provider | Google AI Studio (Gemini API) |
| API Key Env Var | `GOOGLE_API_KEY` in `backend/.env` |

---

## 4. Database Schema

**File:** `backend/ecommerce.db` (SQLite)

### Tables

#### `users`
| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT |
| name | TEXT | NOT NULL |
| email | TEXT | UNIQUE, NOT NULL |
| signup_date | DATE | NOT NULL |

#### `products`
| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT |
| name | TEXT | NOT NULL |
| category | TEXT | NOT NULL |
| price | REAL | NOT NULL |
| stock | INTEGER | NOT NULL |

#### `sales`
| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT |
| user_id | INTEGER | FK → users.id |
| product_id | INTEGER | FK → products.id |
| quantity | INTEGER | NOT NULL |
| sale_date | DATE | NOT NULL |

### Seed Data (from `init_db.py`)
- 3 users: Alice Smith, Bob Jones, Charlie Brown
- 4 products: Laptop ($999), Smartphone ($599), Coffee Maker ($49), Desk Chair ($149)
- 5 sales records spanning April 2023

---

## 5. Architecture & Data Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                        BROWSER (React)                          │
│                                                                 │
│  ┌──────────┐    ┌──────────────┐    ┌──────────────────────┐  │
│  │ Login.jsx│    │   App.jsx    │    │    ChatPage.jsx       │  │
│  │          │───▶│  Dashboard   │    │                      │  │
│  │ Auth sim │    │  Sidebar     │    │  Sessions list       │  │
│  │ localStorage│  │  Charts      │    │  SSE stream reader   │  │
│  └──────────┘    │  Notifs      │    │  Message renderer    │  │
│                  └──────────────┘    └──────────┬───────────┘  │
│                                                 │              │
└─────────────────────────────────────────────────┼──────────────┘
                                                  │ HTTP POST
                                                  │ /chat/stream (SSE)
                                                  │ /chat (JSON)
                                                  │ /health
                                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND (FastAPI + Uvicorn)                   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    main.py                              │   │
│  │                                                         │   │
│  │  POST /chat/stream ──▶ build_messages()                 │   │
│  │                              │                          │   │
│  │                              ▼                          │   │
│  │                    LangGraph ReAct Agent                │   │
│  │                              │                          │   │
│  │              ┌───────────────┼───────────────┐          │   │
│  │              ▼               ▼               ▼          │   │
│  │         get_schema()  execute_query()  generate_chart() │   │
│  │         generate_flowchart()  explain_data()            │   │
│  │              │               │                          │   │
│  │              └───────────────┘                          │   │
│  │                              │                          │   │
│  │                              ▼                          │   │
│  │                    SQLite (ecommerce.db)                 │   │
│  │                              │                          │   │
│  │                              ▼                          │   │
│  │              Gemini 2.0 Flash Lite (Google AI)          │   │
│  │                              │                          │   │
│  │                              ▼                          │   │
│  │              SSE stream → word-by-word tokens           │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 6. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Health check, returns active model name |
| GET | `/health` | Detailed health: model + DB path |
| POST | `/chat` | Standard JSON response (full reply at once) |
| POST | `/chat/stream` | SSE streaming response (word-by-word) |

### POST `/chat/stream` — Request Body
```json
{
  "text": "Show me total sales by product",
  "history": [
    { "role": "user", "text": "previous message" },
    { "role": "agent", "text": "previous reply" }
  ]
}
```

### SSE Event Types (streamed response)
```
data: {"type": "token",  "content": "word "}
data: {"type": "done",   "sql_queries": ["SELECT ..."], "model": "gemini-2.0-flash-lite"}
data: {"type": "error",  "content": "⚠️ Error message"}
```

---

## 7. LangGraph Agent — Tool Definitions

The agent uses a **ReAct loop**: Reason → Act (call tool) → Observe → Repeat until done.

| Tool | Signature | Purpose |
|---|---|---|
| `get_schema` | `() → str` | Returns all table names + column types as JSON |
| `execute_query` | `(query: str) → str` | Runs a SELECT SQL query, returns rows as JSON |
| `generate_chart` | `(chart_type, data, title, x_key, y_key) → str` | Returns a Recharts config JSON block |
| `generate_flowchart` | `(mermaid_syntax: str) → str` | Returns a Mermaid.js diagram config |
| `explain_data` | `(explanation: str) → str` | Returns plain-English data summary |

### Agent Decision Logic (System Prompt Rules)
1. DB question → `get_schema` → `execute_query` → `explain_data`
2. Chart request → `generate_chart` (include JSON block verbatim in reply)
3. Diagram request → `generate_flowchart` (include JSON block verbatim)
4. General conversation → reply directly, no tools

---

## 8. Frontend Component Map

```
App.jsx
├── Login (pages/Login.jsx)
│   ├── MeshBackground          — animated gradient blobs + particles
│   └── Form                    — sign in / sign up toggle, 3D card tilt
│
└── Dashboard (App.jsx)
    ├── Sidebar                 — AuraIcon logo, nav (Insights/Chat), user avatar
    ├── Header                  — Aura Creator branding, Ask Aura btn, NotificationsPanel
    ├── NotificationsPanel      — dropdown with read/unread state
    │
    ├── Insights View (grid layout)
    │   ├── Hero Banner         — dark gradient, animated orbs, stats
    │   ├── Membership BarChart — violet + cyan bars (Recharts)
    │   ├── Revenue AreaChart   — violet gradient fill (Recharts)
    │   ├── Audiences PieChart  — donut chart (Recharts)
    │   ├── Stat Cards (×3)     — Active Bots, Avg Response, DB Queries
    │   └── Earnings Table      — bot rows with storage bars, growth badges
    │
    └── Chat View (pages/ChatPage.jsx)
        ├── Sessions Sidebar    — search, new chat, delete, timestamps
        ├── Chat Header         — AuraIcon, session title, copy/clear
        ├── Message Area
        │   ├── EmptyState      — animated logo + suggestion grid
        │   ├── Message.jsx     — markdown, code blocks, charts, mermaid
        │   ├── ThinkingBubble  — animated dots with status label
        │   └── StreamingBubble — live text with blinking cursor
        └── Input Bar           — textarea, voice (Web Speech API), stop, send
```

---

## 9. Key Design Decisions

### Color System (Color Wheel)
Analogous triad + complementary accents:
| Role | Color | Hex |
|---|---|---|
| Primary | Violet | `#7c3aed` |
| Secondary | Indigo | `#4f46e5` |
| Tertiary | Cyan | `#06b6d4` |
| Success | Emerald | `#10b981` |
| Danger | Rose | `#f43f5e` |
| Warning | Amber | `#f59e0b` |
| Sidebar bg | Deep Indigo | `#0d0a2e` |
| Dashboard bg | Soft Lavender | `#f0f1fa` |

### Why Inline Styles (not Tailwind classes)
Tailwind v4 changed the directive syntax. During development, Tailwind classes were not applying correctly. All component styles were migrated to inline React style objects to ensure consistent rendering across all environments.

### Streaming Architecture
The `/chat/stream` endpoint uses `asyncio.run_in_executor` to run the synchronous LangGraph agent in a thread pool, then streams the response word-by-word with `asyncio.sleep(0.011)` between tokens. The frontend uses the `ReadableStream` API via `fetch` + `getReader()` to consume SSE events.

### Model Fallback Chain
```
gemini-2.0-flash-lite  →  gemini-2.0-flash  →  gemini-2.5-flash
```
On `RESOURCE_EXHAUSTED` (429) errors, the backend automatically switches to the next model in the chain without user intervention.

---

## 10. Running the Project

### Prerequisites
- Python 3.10+
- Node.js 18+
- Google AI Studio API key

### Backend Setup
```bash
# From project root
cd backend
pip install fastapi uvicorn langchain-core langchain-google-genai langgraph python-dotenv

# Add your API key
echo "GOOGLE_API_KEY=your_key_here" > .env

# Initialize the database (first time only)
python init_db.py

# Start the server
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### Frontend Setup
```bash
# From project root
cd frontend
npm install

# Start dev server
npm run dev
```

### Access
| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| API Docs (Swagger) | http://localhost:8000/docs |
| Health Check | http://localhost:8000/health |

---

## 11. Environment Variables

**File:** `backend/.env`

| Variable | Required | Description |
|---|---|---|
| `GOOGLE_API_KEY` | Yes | Google AI Studio API key for Gemini access |

Get your key at: https://aistudio.google.com/app/apikey

---

## 12. Known Limitations & Future Improvements

| Area | Current State | Improvement |
|---|---|---|
| Auth | Simulated (localStorage only) | Integrate real backend auth (JWT + bcrypt) |
| Database | SQLite with seed data | Connect to real PostgreSQL / MySQL |
| Streaming | Word-by-word with sleep delay | True token streaming via Gemini streaming API |
| Sessions | In-memory (lost on refresh) | Persist sessions to backend DB |
| Charts | Recharts (static config) | Add interactive drill-down, date range filters |
| Voice | Web Speech API (Chrome only) | Add Whisper API for cross-browser support |
| Multi-user | Single user | Add user accounts, per-user chat history |
| Deployment | Local only | Dockerize + deploy to cloud (AWS/GCP/Vercel) |

---

## 13. Dependencies Quick Reference

### Python (`pip install`)
```
fastapi
uvicorn[standard]
langchain-core
langchain-google-genai
langgraph
python-dotenv
pydantic
```

### Node.js (`npm install`)
```
react react-dom
framer-motion
recharts
lucide-react
mermaid
markdown-to-jsx
```

### Dev dependencies
```
vite @vitejs/plugin-react
tailwindcss postcss autoprefixer
eslint eslint-plugin-react-hooks
```

---

*Last updated: March 2026 — Aura Creator v1.0*
