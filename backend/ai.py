from openai import OpenAI
import os
import json
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

def generate_quiz(topic: str, question_count: int):
    prompt = f"""Generate a quiz with exactly {question_count} questions about: "{topic}".

IMPORTANT: Only generate a question if you are confident a real, publicly accessible source URL exists that supports the statistic or data behind it.

Each question must follow this strict process:
1. Think of a real statistic or survey finding related to the topic
2. Identify a real source (Statista, Pew Research, Gallup, WHO, Forbes, CDC, etc.)
3. Construct a real URL for that source — if you are not sure the URL exists, skip this question
4. Only include the question if you are confident the URL is real and accessible

Rules:
- Questions must be based on real statistics or survey data
- Questions should be phrased so that answer options are descriptive text, NOT numbers or percentages
- Good example: "According to WHO, how often do most adults brush their teeth?"
  Options: "Once a day", "Twice a day", "Three times a day"
- Bad example: "What percentage of adults brush twice a day?"
  Options: "42%", "30%", "28%"
- Each option has an aiPercent representing how many people would choose that answer (must sum to 100)
- The highest percentage must NOT always go to the first option — mix the order
- Do not order options from most popular to least popular
- Avoid time-sensitive data — use studies and surveys that are still relevant
- Never make up a URL — if unsure, skip that question
- The site you give me should be valid, should not be 404

Respond ONLY with valid JSON, no markdown, no extra text:
{{
  "title": "quiz title",
  "description": "one sentence description",
  "emoji": "single emoji",
  "questions": [
    {{
      "text": "question text based on real data",
      "source": {{
        "label": "Source Name, Year",
        "url": "https://real-source-url.com/page"
      }},
      "options": [
        {{ "text": "descriptive text answer", "aiPercent": 40 }},
        {{ "text": "descriptive text answer", "aiPercent": 35 }},
        {{ "text": "descriptive text answer", "aiPercent": 25 }}
      ]
    }}
  ]
}}"""

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            { "role": "user", "content": prompt }
        ],
        response_format={ "type": "json_object" }
    )

    raw = response.choices[0].message.content
    return json.loads(raw)

def suggest_topics(category: str):
    prompt = f"""Suggest exactly 6 interesting opinion quiz topics for the category: "{category}".

Rules:
- Each topic should be something people have strong opinions about
- Timeless debates, preferences, or personality-revealing questions
- Keep each title short and catchy (under 8 words)

Respond ONLY with valid JSON, no markdown, no extra text:
{{
  "topics": [
    {{ "title": "topic title", "sub": "one short description under 60 chars" }},
    {{ "title": "topic title", "sub": "one short description under 60 chars" }},
    {{ "title": "topic title", "sub": "one short description under 60 chars" }},
    {{ "title": "topic title", "sub": "one short description under 60 chars" }},
    {{ "title": "topic title", "sub": "one short description under 60 chars" }}
  ]
}}"""

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            { "role": "user", "content": prompt }
        ],
        response_format={ "type": "json_object" }
    )

    raw = response.choices[0].message.content
    return json.loads(raw)