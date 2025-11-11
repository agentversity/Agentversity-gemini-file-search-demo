from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pathlib import Path
import os
import time

from dotenv import load_dotenv
from google import genai
from google.genai import types


load_dotenv()

API_KEY = os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY")
FILE_SEARCH_STORE_NAME = os.getenv("FILE_SEARCH_STORE_NAME")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Question(BaseModel):
    question: str


@app.get("/")
def read_root():
    return {"message": "Gemini File Search demo backend is running 🚀"}


@app.post("/ask")
def ask_question(payload: Question):
    """
    If API_KEY and FILE_SEARCH_STORE_NAME are set locally,
    use Gemini File Search. Otherwise, return a mock response.
    """
    user_question = payload.question

    
    if not API_KEY or not FILE_SEARCH_STORE_NAME:
        mock_answer = (
            "This is a mock answer. To enable real Gemini File Search, "
            "set GOOGLE_API_KEY (or GEMINI_API_KEY) and FILE_SEARCH_STORE_NAME "
            "in your local environment."
        )
        return {
            "answer": mock_answer,
            "question": user_question,
            "using_real_api": False,
            "sources": [],
        }

    client = genai.Client(api_key=API_KEY)

    tool = types.Tool(
        file_search=types.FileSearch(
            file_search_store_names=[FILE_SEARCH_STORE_NAME]
        )
    )

    config = types.GenerateContentConfig(
        tools=[tool],
    )

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=user_question,
        config=config,
    )

    answer_text = getattr(response, "text", None) or ""

    sources = []
    try:
        candidate = response.candidates[0]
        gm = getattr(candidate, "grounding_metadata", None)
        if gm and getattr(gm, "grounding_chunks", None):
            for chunk in gm.grounding_chunks:
                sources.append(
                    {
                        "reference": getattr(chunk, "retrieval_metadata", None),
                        "snippet": getattr(chunk, "content", None),
                    }
                )
    except Exception:
        sources = []

    return {
        "answer": answer_text,
        "question": user_question,
        "using_real_api": True,
        "sources": sources,
    }


@app.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    """
    Upload a single document to the existing File Search store.
    Supported types: .txt, .pdf
    """
    if not API_KEY or not FILE_SEARCH_STORE_NAME:
        raise HTTPException(
            status_code=400,
            detail="File Search is not configured on this server.",
        )

    suffix = Path(file.filename).suffix.lower()
    if suffix not in [".txt", ".pdf"]:
        raise HTTPException(
            status_code=400,
            detail="Only .txt and .pdf files are supported for now.",
        )

    upload_dir = Path("uploads")
    upload_dir.mkdir(exist_ok=True)
    dest_path = upload_dir / file.filename

    contents = await file.read()
    with open(dest_path, "wb") as f:
        f.write(contents)

    client = genai.Client(api_key=API_KEY)

    operation = client.file_search_stores.upload_to_file_search_store(
        file_search_store_name=FILE_SEARCH_STORE_NAME,
        file=str(dest_path),
        config={"display_name": file.filename},
    )

    while True:
        op = client.operations.get(operation)
        if getattr(op, "done", False):
            break
        time.sleep(3)

    return {"message": f"Uploaded and indexed: {file.filename}"}
