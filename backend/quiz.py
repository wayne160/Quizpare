import json
import os

QUIZZES_PATH = os.path.join(os.path.dirname(__file__), "data", "quizzes.json")

def get_quizzies_by_category(category: str) -> list:
    with open(QUIZZES_PATH, "r", encoding="utf-8") as f:
        quizzes = json.load(f)
    return [quiz for quiz in quizzes if quiz["category"] == category]

def get_quiz_by_id(quiz_id: str) -> dict:
    with open(QUIZZES_PATH, "r", encoding="utf-8") as f:
        quizzes = json.load(f)
    for quiz in quizzes:
        if quiz["id"] == quiz_id:
            return quiz
    return None