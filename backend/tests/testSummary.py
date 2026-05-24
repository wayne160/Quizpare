import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))

from ai import generate_summary

quiz = {
    "id": "0",
    "title": "Brushing Teeth",
    "description": "See how is your teeth brushing habits compared to others!",
    "emoji": "🪥",
    "category": "lifestyle",
    "questions": [
        {
            "text": "How often do you brush your teeth?",
            "source": "https://ada.org.au/fdi-world-dental-federation-releases-toothbrushing-consensus",
            "options": [
                {
                    "text": "Twice a day",
                    "percentage": 53
                },
                {
                    "text": "Less than twice a day",
                    "percentage": 47
                }
            ]
        },
        {
            "text": "How often do you floss your teeth?",
            "source": "https://sunvalleypediatricdentistry.com/statistics-brushing-flossing-oral-health/",
            "options": [
                {
                    "text": "Daily",
                    "percentage": 50.1
                },
                {
                    "text": "Less than daily",
                    "percentage": 31
                },
                {
                    "text": "Never",
                    "percentage": 18.5
                }
            ]
        },
        {
            "text": "Do you have at least one tooth with untreated dental decay?",
            "source": "https://aestheticdentalclinic.com.au/dental-teeth-oral-health-statistics-australia/",
            "options": [
                {
                    "text": "Yes",
                    "percentage": 32
                },
                {
                    "text": "No",
                    "percentage": 68
                }
            ]
        },
        {
            "text": "Does dental pain impact you at work?",
            "source": "https://543dentalcentre.co.uk/healthcare/survey-reveals-shocking-statistics-about-nations-oral-hygiene/",
            "options": [
                {
                    "text": "Yes",
                    "percentage": 26
                },
                {
                    "text": "No",
                    "percentage": 74
                }
            ]
        },
        {
            "text": "Do you share your toothbrush with someone else?",
            "source": "https://www.nationaldentalcare.com.au/blog/30-fantastic-toothbrush-facts",
            "options": [
                {
                    "text": "Yes",
                    "percentage": 55
                },
                {
                    "text": "No",
                    "percentage": 45
                }
            ]
        }
    ]
}

user_answers = [
    "Less than twice a day",
    "Never",
    "Yes",
    "Yes",
    "Yes"
]

result = generate_summary(quiz, user_answers)
print(result)