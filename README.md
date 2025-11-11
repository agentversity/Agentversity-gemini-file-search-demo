# Agentversity Gemini File Search Demo

A simple RAG (Retrieval-Augmented Generation) app using **Google Gemini File Search**.  
Upload PDF/TXT files and ask questions — Gemini finds and answers from your docs.

---

## 🧩 Setup

### 1️⃣ Clone the repo
```bash
git clone https://github.com/<your-username>/agentversity-gemini-file-search-demo.git
cd agentversity-gemini-file-search-demo

2️⃣ Backend setup
cd backend
python -m venv venv
venv\Scripts\activate   # (Windows)
# source venv/bin/activate   # (Mac/Linux)
pip install -r requirements.txt

3️⃣ Create .env
Create a file backend/.env:
GEMINI_API_KEY=your_api_key_here
FILE_SEARCH_STORE_NAME=fileSearchStores/agentversitygeminifilesearc-xxxxx

4️⃣ Create a File Search Store
python gemini_file_search.py
Copy the printed store name → paste it into .env under FILE_SEARCH_STORE_NAME.

5️⃣ Run backend
uvicorn main:app --reload
Backend runs at: http://localhost:8000

6️⃣ Frontend setup
Open new terminal:
cd frontend
npm install
npm run dev


Frontend runs at: http://localhost:5173

How to use:
Open http://localhost:5173
Upload a .txt or .pdf file
Ask any question about the file
Gemini will search and answer instantly

⚙️ Tech Stack
FastAPI (Backend)
React + Vite (Frontend)
Google Gemini 2.5 Flash + File Search API

