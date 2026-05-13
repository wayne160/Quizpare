from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from ai import generate_quiz, suggest_topics

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/test")
def test():
    quiz = generate_quiz("brushing teeth", 5)
    return quiz

@app.get("/topics/suggest")
def topics_suggest(category: str):
    result = suggest_topics(category)
    return result