from openai import OpenAI
from tavily import TavilyClient
import os
import json
from dotenv import load_dotenv

load_dotenv()

openai_client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
tavily_client = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))


def search_sources(topic: str) -> list:
    results = tavily_client.search(
        query=f"what percentage of people {topic} survey study research",
        max_results=5,
        include_raw_content=False,
        include_answer=True
    )
    return results.get("results", [])


def generate_quiz(topic: str, question_count: int):
    # step 1 — search for real sources
    sources = search_sources(topic)

    if not sources:
        raise ValueError(f"No sources found for topic: {topic}")

    # step 2 — format sources for the prompt
    sources_text = "\n\n".join([
        f"Source {i+1}:\nTitle: {s['title']}\nURL: {s['url']}\nContent: {s['content'][:400]}"
        for i, s in enumerate(sources)
    ])

    # step 3 — generate quiz based on real sources
    prompt = f"""Generate a quiz with exactly {question_count} questions about: "{topic}".

You MUST only use the sources provided below. Do not invent any facts, statistics, or URLs.

Real sources:
{sources_text}

Each question must:
1. Be based on a real fact or statistic found in the sources above
2. Use the exact URL from the source it came from — do not modify or invent URLs
3. Have descriptive text answers — NOT numbers or percentages as options

Rules:
- No right or wrong answers — purely how people feel or what they think
- Questions should be phrased so answers are descriptive text, not numbers
- Good example: "How often do most adults brush their teeth?"
  Options: "Once a day", "Twice a day", "Three times a day"
- Bad example: "What percentage of adults brush twice a day?"
  Options: "42%", "30%", "28%"
- For each option, estimate what % of people would choose it (must sum to 100)
- Be realistic with percentages, avoid equal splits
- The highest percentage must NOT always go to the first option — mix the order
- Do not order options from most popular to least popular
- Questions should still make sense 5 years from now

Respond ONLY with valid JSON, no markdown, no extra text:
{{
  "title": "quiz title",
  "description": "one sentence description",
  "emoji": "single emoji",
  "questions": [
    {{
      "text": "question text based on real source",
      "source": {{
        "label": "Source title, Year",
        "url": "https://exact-url-from-sources-above.com"
      }},
      "options": [
        {{ "text": "descriptive answer", "aiPercent": 40 }},
        {{ "text": "descriptive answer", "aiPercent": 35 }},
        {{ "text": "descriptive answer", "aiPercent": 25 }}
      ]
    }}
  ]
}}"""

    response = openai_client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"}
    )

    raw = response.choices[0].message.content
    data = json.loads(raw)

    # safety shuffle
    for question in data["questions"]:
        random.shuffle(question["options"])

    return data


def suggest_topics(category: str) -> list:
    prompt = f"""Suggest exactly 5 interesting quiz topics for the category: "{category}".

Rules:
- Each topic should be something people have strong opinions about
- Timeless debates, preferences, or personality-revealing questions
- Avoid time-sensitive topics or recent news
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

    response = openai_client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"}
    )

    raw = response.choices[0].message.content
    return json.loads(raw)