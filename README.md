# Building Intelligent LLM Agents for Database Interaction & Visualization

An end-to-end conversational AI application where an LLM agent interacts with a database, executes SQL queries, and generates dynamic, animated visualizations using React and Recharts. Built for the iTech AI Innovation Hackathon 2026.

## Technologies Used
*   **Frontend**: React.js (Vite), Tailwind CSS, Framer Motion, Recharts, Mermaid.js
*   **Backend**: Python, FastAPI, LangChain, SQLite
*   **LLM**: Google Gemini (via `langchain-google-genai`)

## Features
*   💬 **Responsive Chat UI**: Real-time interaction with the LLM.
*   📊 **Dynamic Charts**: Autonomously generated Bar, Line, Pie, and Scatter plots.
*   📐 **Diagrams**: Mermaid.js ER and Process pipelines.
*   🎙️ **Voice Input**: Integrated browser Web Speech API.
*   💾 **Export functionality**: Download graph data directly to CSV.
*   🔍 **SQL Transparency**: View exactly what queries the model generated.

## System Setup Instructions

### 1. Backend Setup (FastAPI + LangChain)

Open a terminal and navigate to the `backend` directory:

```bash
cd backend
```

1.  **Install Python Dependencies:**
    ```bash
    pip install fastapi uvicorn langchain langchain-google-genai pydantic sqlalchemy
    ```

2.  **Initialize the Database:**
    Generates `ecommerce.db` with dummy tables (users, products, sales).
    ```bash
    python init_db.py
    ```

3.  **Set your Google Gemini API Key:**
    *   **Windows:** `set GOOGLE_API_KEY=your_api_key_here`
    *   **Mac/Linux:** `export GOOGLE_API_KEY=your_api_key_here`

4.  **Run the Server:**
    Before running the server, make sure your virtual environment is activated. If you haven't created one, you can run the server directly using the python executable from the venv:
    ```bash
    ..\venv\Scripts\python.exe -m uvicorn main:app --reload
    ```
    ..\venv\Scripts\Activate.ps1
    
     python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload

    *(Alternatively, if your environment is activated, you can just run `uvicorn main:app --reload`)*
    
    The backend will start at `http://127.0.0.1:8000`.

### 2. Frontend Setup (React + Vite)

Open a *new* terminal window and navigate to the `frontend` directory:

```bash
cd frontend
```

1.  **Install Node Dependencies:**
    (All required Tailwind and Recharts packages are preconfigured in package.json)
    ```bash
    npm install
    ```

2.  **Run the Development Server:**
    ```bash
    npm run dev
    ```

3.  **Open the Application:**
    Navigate to the Local URL provided by Vite (usually `http://localhost:5173`).

---
### Example Prompts to Try:
*   *"What tables exist in the database?"*
*   *"Show me a bar chart of the products available in stock."*
*   *"Create an ER diagram showing how the tables relate to each other."*
*   *(Toggle the 'View Generated SQL' button to see under the hood).*