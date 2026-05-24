from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from ai import generate_quiz, suggest_topics, search_sources, generate_summary
from quiz import get_quizzies_by_category, get_quiz_by_id
from dotenv import load_dotenv
import os

load_dotenv()
app = FastAPI()

FRONTEND_URL = os.getenv("FRONTEND_URL")

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=[FRONTEND_URL],
    allow_methods=["*"],
    allow_headers=["*"],
)

class GenerateRequest(BaseModel):
    topic: str
    question_count: int = 5

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/quiz/generate")
def quiz_generate(topic: str):
    try:
        quiz = generate_quiz(topic)
        return quiz
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        print(e)
        raise HTTPException(status_code=500, detail="failed to generate quiz")

@app.get("/test/tavily")
def test_tavily(topic: str):
    results = search_sources(topic)
    return results

@app.get("/topics/suggest")
def topics_suggest(category: str):
    result = suggest_topics(category)
    return result

@app.get("/quiz")
def get_quizzies(category: str):
    result = get_quizzies_by_category(category)
    return result

@app.get("/quiz/{quiz_id}")
def get_quiz(quiz_id: str):
    result = get_quiz_by_id(quiz_id)
    return result

class SummaryRequest(BaseModel):
    quiz_id: str
    answers: list[str]

@app.post("/quiz/summary")
def quiz_summary(req: SummaryRequest):
    try:
        quiz = get_quiz_by_id(req.quiz_id)
        summary = generate_summary(quiz, req.answers)
        return {"summary": summary}
    except Exception as e:
        print(e)
        raise HTTPException(status_code=500, detail="failed to generate summary")
