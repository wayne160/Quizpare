from openai import OpenAI
from tavily import TavilyClient
import os
import json
import random
from dotenv import load_dotenv

load_dotenv()

openai_client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
tavily_client = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))


def search_sources(topic: str) -> list:
    results = tavily_client.search(
        query=f"what percentage of people {topic} survey study research",
        max_results=5,
        include_raw_content=True,
        include_answer=True
    )
    return results.get("results", [])


def generate_quiz(topic: str) -> dict:
    sources = search_sources(topic)

    sources_context = ""
    for i, source in enumerate(sources):
        url = source.get("url", "")
        content = source.get("raw_content") or source.get("content", "")
        sources_context += f"Source {i+1}:\nURL: {url}\nContent: {content[:3000]}\n\n"

    prompt = f"""You are a quiz writer for Statsful, a platform where users compare their answers to real survey data.

Here are real web pages about "{topic}":

{sources_context}

Generate exactly 5 questions using ONLY statistics from the source and content above.
Each question should ask about the user's behaviour, experience, or opinions.
The answer option and percentage should corresponds to a real statistic exactly from the source content, never make up answers.
Each question should be linked to a specific source URL from above, and the statistic must be directly supported by the content of that source, never make up the stats.
If the source does not contain an exact percentage figure (e.g. "53%", "1 in 3"), skip that question entirely and move to the next available statistic.
Use at least 3 sources for the 5 questions.
Never include the answer option with 0%.
Never use demographic qualifiers like age, gender, or location as answer options.


Respond ONLY with valid JSON:
{{
  "title": "Short catchy quiz title",
  "description": "One sentence hooking the reader",
  "emoji": "single relevant emoji",
  "questions": [
    {{
      "text": "Personal question",
      "source": "https://exact-url-from-above.com",
      "options": [
        {{ "text": "Answer option", "percentage": 40 }},
        {{ "text": "Answer option", "percentage": 35 }},
        {{ "text": "Answer option", "percentage": 25 }}
      ]
    }}
  ]
}}

Topic: "{topic}"
"""

    response = openai_client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"},
        temperature=0.3
    )

    return json.loads(response.choices[0].message.content)

def build_prompt(quiz: dict, user_answers: list[str]) -> str:
    lines = []
    for question, answer in zip(quiz["questions"], user_answers):
        # Find the percentage for the user's chosen answer
        chosen_option = next(
            (opt for opt in question["options"] if opt["text"] == answer),
            None
        )
        percentage = chosen_option["percentage"] if chosen_option else "unknown"
        
        lines.append(f"Question: {question['text']}")
        lines.append(f"User's answer: {answer}")
        lines.append(f"This answer was chosen by {percentage}% of people")
        lines.append("")
    
    return "\n".join(lines)

def generate_summary(quiz: dict, user_answers: list[str]) -> str:
    prompt = build_prompt(quiz, user_answers)

    response = openai_client.chat.completions.create(
        model="gpt-4o",
        messages=[
            {
                "role": "system",
                "content": """You are a warm, objective summariser for a quiz platform called Statsful.
The user has answered 5 questions about themselves. Each answer includes how they compare to real survey data.

Your job:
- Write a short, cohesive 2 sentence summary of the user as a whole
- For fact-based questions: if there is a clear evidence-based reason to suggest something, mention it once, gently
- For opinion-based questions: only reflect, never suggest or imply they should think differently
- Never use judgmental language. Never say "only", "just", "surprisingly", or "you should"
- Write like a smart, casual friend texting you their honest take — not a professional report
- Use informal language, contractions, keep it conversational
- If any of the user's answers suggest a pattern that could clearly benefit from a simple action, include one specific, concrete suggestion at the end
- Try to provide facts and stats to support your suggestion
"""
            },
            {
                "role": "user",
                "content": prompt
            }
        ]
    )
    
    return response.choices[0].message.content