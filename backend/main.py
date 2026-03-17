from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import sqlite3, json, asyncio
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).parent
load_dotenv(BASE_DIR / ".env")
DB_PATH = str(BASE_DIR / "ecommerce.db")

from langchain_core.tools import tool
from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.prebuilt import create_react_agent
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Schema cache -- loaded once at startup, never re-fetched
_SCHEMA_CACHE = ""

def _load_schema():
    global _SCHEMA_CACHE
    if _SCHEMA_CACHE:
        return _SCHEMA_CACHE
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("SELECT name FROM sqlite_master WHERE type='table';")
    schema = {}
    for (tbl,) in cur.fetchall():
        cur.execute(f"PRAGMA table_info({tbl});")
        schema[tbl] = [f"{c[1]} ({c[2]})" for c in cur.fetchall()]
    conn.close()
    _SCHEMA_CACHE = json.dumps(schema)
    return _SCHEMA_CACHE

@tool
def get_schema() -> str:
    """Returns all table names and column definitions from the SQLite database as JSON."""
    return _load_schema()

@tool
def execute_query(query: str) -> str:
    """Executes a SELECT SQL query on the SQLite database and returns results as JSON."""
    try:
        conn = sqlite3.connect(DB_PATH)
        cur = conn.cursor()
        cur.execute(query)
        cols = [d[0] for d in cur.description] if cur.description else []
        rows = cur.fetchall()
        conn.close()
        return json.dumps({"columns": cols, "rows": rows})
    except Exception as e:
        return json.dumps({"error": str(e)})

@tool
def generate_chart(chart_type: str, data: str, title: str, x_key: str, y_key: str) -> str:
    """Builds a Recharts config for the frontend.
    chart_type: bar | line | pie | scatter.
    data: JSON string array of objects.
    """
    try:
        parsed = json.loads(data)
    except Exception:
        parsed = []
    cfg = {
        "type": "chart",
        "chart_type": chart_type,
        "title": title,
        "data": parsed,
        "x_key": x_key,
        "y_key": y_key,
    }
    return f"```json\n{json.dumps(cfg)}\n```"

@tool
def generate_flowchart(mermaid_syntax: str) -> str:
    """Returns a Mermaid.js diagram config for ER or flow diagrams."""
    return f"```json\n{json.dumps({'type': 'mermaid', 'syntax': mermaid_syntax})}\n```"

TOOLS = [get_schema, execute_query, generate_chart, generate_flowchart]

def build_system_prompt():
    schema = _load_schema()
    return (
        "You are Aura Creator, a fast and precise AI database assistant.\n\n"
        f"DATABASE SCHEMA (SQLite):\n{schema}\n\n"
        "RULES:\n"
        "1. For database questions: call execute_query directly (schema is above, skip get_schema).\n"
        "2. For chart requests: call generate_chart with queried data, include the ```json``` block verbatim.\n"
        "3. For ER/flow diagrams: call generate_flowchart, include the ```json``` block verbatim.\n"
        "4. For greetings or non-DB questions: reply directly, no tools.\n"
        "5. Be concise. Format numbers with commas."
    )

# Model chain -- confirmed accessible on this API key
MODEL_CHAIN = [
    "gemini-2.0-flash-lite",
    "gemini-2.0-flash",
    "gemini-2.5-flash",
]

# Agent cache -- built once per model, reused forever
_AGENTS = {}

def get_agent(model_name):
    if model_name not in _AGENTS:
        llm = ChatGoogleGenerativeAI(
            model=model_name,
            temperature=0.0,
            max_retries=0,
            request_timeout=25,
        )
        _AGENTS[model_name] = create_react_agent(llm, TOOLS)
        print(f"Built agent for {model_name}")
    return _AGENTS[model_name]

# Pre-warm at startup
ACTIVE_MODEL = MODEL_CHAIN[0]
try:
    _load_schema()
    get_agent(ACTIVE_MODEL)
    print(f"Ready -- model={ACTIVE_MODEL}")
except Exception as e:
    print(f"Startup failed: {e}")
    raise

class Msg(BaseModel):
    role: str
    text: str

class ChatRequest(BaseModel):
    text: str
    history: list[Msg] = []

def build_messages(req):
    msgs = [SystemMessage(content=build_system_prompt())]
    for m in req.history[-4:]:
        msgs.append(
            HumanMessage(content=m.text) if m.role == "user"
            else AIMessage(content=m.text)
        )
    msgs.append(HumanMessage(content=req.text))
    return msgs

def is_quota_error(err):
    return any(k in err for k in ["RESOURCE_EXHAUSTED", "429", "quota", "rate", "limit"])

def is_auth_error(err):
    return any(k in err for k in ["401", "403", "API_KEY", "INVALID_ARGUMENT", "api key"])

def extract_output(response):
    all_msgs = response.get("messages", [])
    output = all_msgs[-1].content if all_msgs else ""
    if isinstance(output, list):
        output = " ".join(
            p.get("text", "") if isinstance(p, dict) else str(p)
            for p in output
        )
    output = str(output).strip()
    sql_queries = []
    for m in all_msgs:
        for tc in getattr(m, "tool_calls", None) or []:
            if tc["name"] == "execute_query":
                sql_queries.append(tc["args"].get("query", ""))
    return output, sql_queries

QUOTA_MSG = (
    "## API Quota Exhausted\n\n"
    "Your Google AI Studio key hit its daily free limit.\n\n"
    "**Fix in 2 minutes:**\n"
    "1. Go to https://aistudio.google.com/app/apikey\n"
    "2. Click **Create API key** (free)\n"
    "3. Open `backend/.env` and replace `GOOGLE_API_KEY=...`\n"
    "4. Restart: `python -m uvicorn main:app --reload`\n\n"
    "Free tier resets every 24 hours."
)

@app.get("/")
def root():
    return {"status": "ok", "model": ACTIVE_MODEL}

@app.get("/health")
def health():
    return {"status": "healthy", "model": ACTIVE_MODEL, "db": DB_PATH}

@app.post("/chat")
async def chat(req: ChatRequest):
    """JSON endpoint -- returns full response at once."""
    global ACTIVE_MODEL
    msgs = build_messages(req)
    for model_name in MODEL_CHAIN:
        try:
            ag = get_agent(model_name)
            response = ag.invoke({"messages": msgs})
            output, sql_queries = extract_output(response)
            ACTIVE_MODEL = model_name
            return {"reply": output, "sql_queries": sql_queries, "model": model_name}
        except Exception as e:
            err = str(e)
            print(f"Error {model_name}: {err[:100]}")
            if is_auth_error(err):
                return {"reply": "Invalid API key. Update backend/.env and restart.", "sql_queries": []}
            if is_quota_error(err):
                continue
            return {"reply": f"Error: {err[:300]}", "sql_queries": []}
    return {"reply": QUOTA_MSG, "sql_queries": []}


@app.post("/chat/stream")
async def chat_stream(req: ChatRequest):
    """SSE streaming endpoint -- streams response word-by-word."""
    global ACTIVE_MODEL
    msgs = build_messages(req)

    async def event_stream():
        global ACTIVE_MODEL
        for model_name in MODEL_CHAIN:
            try:
                ag = get_agent(model_name)
                loop = asyncio.get_event_loop()
                response = await loop.run_in_executor(
                    None,
                    lambda a=ag, m=msgs: a.invoke({"messages": m})
                )
                output, sql_queries = extract_output(response)
                ACTIVE_MODEL = model_name

                # Stream in 3-word chunks for fast display
                words = output.split(" ")
                chunk_size = 3
                for i in range(0, len(words), chunk_size):
                    chunk = " ".join(words[i:i + chunk_size])
                    if i + chunk_size < len(words):
                        chunk += " "
                    yield f"data: {json.dumps({'type': 'token', 'content': chunk})}\n\n"
                    await asyncio.sleep(0.005)

                yield f"data: {json.dumps({'type': 'done', 'sql_queries': sql_queries, 'model': model_name})}\n\n"
                return

            except Exception as e:
                err = str(e)
                print(f"Stream error {model_name}: {err[:100]}")
                if is_auth_error(err):
                    yield f"data: {json.dumps({'type': 'error', 'content': 'Invalid API key. Update backend/.env and restart.'})}\n\n"
                    return
                if is_quota_error(err):
                    continue
                yield f"data: {json.dumps({'type': 'error', 'content': f'Error: {err[:200]}'})}\n\n"
                return

        yield f"data: {json.dumps({'type': 'error', 'content': QUOTA_MSG})}\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        }
    )
