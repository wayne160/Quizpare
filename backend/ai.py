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
        include_raw_content=False,
        include_answer=True
    )
    return results.get("results", [])


def generate_quiz(topic: str) -> dict:
    """
    Generates a 5-question quiz about the topic using the OpenAI API.
    GPT-4o-mini recalls real survey sources from its training knowledge
    and writes questions based only on verified statistics.
    """
    QUESTION_COUNT = 5

    prompt = f"""You are a quiz writer for a stats-based quiz platform. Users answer questions about themselves, then see how their answer compares to real survey data.

Generate exactly {QUESTION_COUNT} questions about: "{topic}"

STRICT RULES:
1. You MUST find real, verifiable statistics from at least 3 different organisations (e.g. Gallup, Pew Research, ESA, ASPCA, NRA, ThredUp, AVMA, YouGov, CDC, BLS, etc).
2. Only use statistics you are genuinely confident exist — do NOT invent percentages or make up sources.
3. Use REAL URLs that actually exist and are publicly accessible — do not modify or fabricate URLs.
4. You MUST use at least 3 different source organisations across the 5 questions — do not use the same organisation for all questions.
5. Each question must be PERSONAL and INCLUSIVE — answerable by ANY adult regardless of their situation.
   - BAD: "What is the main reason you take your pet to the vet?" (assumes they own a pet)
   - GOOD: "Do you own a pet?" (anyone can answer)
6. MATCH the question type to what the source measured:
   - If the source measured actual behaviour → ask "what do YOU do / have / experience"
   - If the source measured people's opinions → ask "what do YOU think / believe / feel"
   - NEVER ask "what do you think" when the stat measures real behaviour
7. Answer options must be DESCRIPTIVE TEXT — never use percentages or numbers as options.
   - BAD options: "42%", "Yes (30%)", "67 percent"
   - GOOD options: "Yes, I do", "No, never", "Sometimes"
8. aiPercent values across all options in a question MUST sum to exactly 100.
9. Do NOT order options from most to least popular — mix the order.
10. The highest aiPercent must NOT always be the first option.
11. Questions must still make sense 5+ years from now.
12. If you cannot find enough real, verified data for this topic from 3+ different organisations, return an error JSON instead (see format below).

Respond ONLY with valid JSON, no markdown, no explanation.

If the topic has enough data:
{{
  "success": true,
  "title": "Short catchy quiz title — do NOT end with the word Habits. Make it a question or punchy phrase.",
  "description": "One sentence that teases a surprising stat or hooks the reader — do NOT write 'compare yourself to others'.",
  "emoji": "single relevant emoji",
  "category": "one of: lifestyle, sports, gaming, food, health, relationships, money, technology",
  "questions": [
    {{
      "text": "Question phrased personally so the user answers about themselves",
      "source": {{
        "label": "Organisation name, Year",
        "url": "https://real-publicly-accessible-url.com"
      }},
      "options": [
        {{ "text": "Descriptive answer option", "aiPercent": 40 }},
        {{ "text": "Descriptive answer option", "aiPercent": 35 }},
        {{ "text": "Descriptive answer option", "aiPercent": 25 }}
      ]
    }}
  ]
}}

If the topic does NOT have enough verified data from 3+ different organisations:
{{
  "success": false,
  "reason": "Brief explanation of why — e.g. 'Billiards data is mostly paywalled or outdated. Try a broader topic like sports or leisure activities.'"
}}

Topic: "{topic}"
"""

    response = openai_client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"},
        temperature=0.3
    )

    raw = response.choices[0].message.content
    data = json.loads(raw)

    # If GPT flagged the topic as insufficient
    if not data.get("success"):
        raise ValueError(data.get("reason", f"Could not generate a verified quiz for '{topic}'."))

    # Validate at least 3 different source organisations
    used_domains = set()
    for q in data.get("questions", []):
        url = q.get("source", {}).get("url", "")
        try:
            domain = urlparse(url).netloc.replace("www.", "")
            used_domains.add(domain)
        except Exception:
            pass

    # if len(used_domains) < 3:
    #     raise ValueError(
    #         f"Quiz only used {len(used_domains)} source domain(s): {', '.join(used_domains)}. "
    #         f"At least 3 different organisations required. Try regenerating."
    #     )

    # Validate aiPercent sums and shuffle options
    for i, question in enumerate(data.get("questions", [])):
        options = question.get("options", [])

        total = sum(opt.get("aiPercent", 0) for opt in options)
        if total != 100:
            raise ValueError(
                f"Question {i+1} aiPercent values sum to {total}, not 100. "
                f"Question: '{question.get('text', '')}'"
            )

        random.shuffle(options)
        question["options"] = options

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
"""
            },
            {
                "role": "user",
                "content": prompt
            }
        ]
    )
    
    return response.choices[0].message.content