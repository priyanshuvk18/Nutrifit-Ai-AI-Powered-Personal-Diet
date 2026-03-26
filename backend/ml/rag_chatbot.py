import os
from google import genai
try:
    from google.genai import types
except ImportError:
    # Fallback for older versions if needed, though we just installed it
    types = None
from typing import List, Dict, Tuple

# Initialize Gemini client - will be set when module loads
_client = None

def get_gemini_client():
    """Get or initialize Gemini client"""
    global _client
    if _client is None:
        # Import settings - this will load from .env file automatically
        from ..config import settings
        api_key = settings.GEMINI_API_KEY
        
        if not api_key:
            raise ValueError("Gemini API key not found. Please set GEMINI_API_KEY in your .env file.")
        
        print(f"Initializing Gemini client (google-genai)...")
        _client = genai.Client(api_key=api_key)
    return _client


# Health and nutrition knowledge base
HEALTH_KNOWLEDGE = [
# ... (keeping the same knowledge base content as before)
    "Diabetes management requires limiting sugar and refined carbohydrates. Focus on whole grains, lean proteins, and vegetables.",
    "High blood pressure can be managed through reducing sodium intake, eating potassium-rich foods, and regular exercise.",
    "High cholesterol diet should include omega-3 fatty acids, soluble fiber, and avoid trans fats and saturated fats.",
    "Thyroid disorders require adequate iodine intake. Cruciferous vegetables should be cooked before eating.",
    "Weight loss requires creating a calorie deficit through balanced diet and regular physical activity.",
    "Vitamin D deficiency can be addressed through sun exposure, fortified foods, and supplements if needed.",
    "Iron-rich foods include red meat, spinach, lentils, and fortified cereals. Vitamin C enhances iron absorption.",
    "Protein requirements vary based on activity level. Athletes need 1.6-2.2g per kg body weight.",
    "Hydration is crucial. Drink at least 8 glasses of water daily, more during exercise.",
    "Complex carbohydrates from whole grains provide sustained energy compared to simple sugars.",
    "Healthy fats from nuts, avocados, and olive oil support heart health and nutrient absorption.",
    "Regular exercise includes 150 minutes of moderate activity or 75 minutes of vigorous activity weekly.",
    "Strength training should be done 2-3 times per week for all major muscle groups.",
    "Cardio exercises like walking, running, cycling improve heart health and burn calories.",
    "Yoga and stretching improve flexibility, reduce stress, and complement other exercises.",
    "Post-workout nutrition should include both protein and carbohydrates for recovery.",
    "Meal timing matters. Eating protein before bed can aid muscle recovery.",
    "Fiber intake should be 25-30g daily for digestive health and blood sugar control.",
    "Antioxidant-rich foods like berries, dark chocolate, and green tea combat inflammation.",
    "Mediterranean diet patterns are associated with reduced risk of chronic diseases.",
    "For weight loss, aim for a deficit of 500-750 calories per day for sustainable 1-1.5 lbs loss per week.",
    "Intermittent fasting can help with weight management but isn't suitable for everyone.",
    "Sleep is crucial for health - aim for 7-9 hours per night for optimal hormone regulation.",
    "Stress management through meditation, deep breathing, or yoga can improve overall health.",
    "Probiotics from yogurt, kefir, and fermented foods support gut health and immunity.",
]


def simple_keyword_search(query: str, knowledge: List[str], top_k: int = 3) -> List[str]:
    """Simple keyword-based search for relevant knowledge"""
    query_lower = query.lower()
    keywords = query_lower.split()
    
    # Score each document based on keyword matches
    scored_docs = []
    for doc in knowledge:
        doc_lower = doc.lower()
        score = sum(1 for word in keywords if word in doc_lower)
        if score > 0:
            scored_docs.append((score, doc))
    
    # Sort by score and return top k
    scored_docs.sort(key=lambda x: x[0], reverse=True)
    return [doc for score, doc in scored_docs[:top_k]]


class SimpleChatbot:
    """Simplified health assistant chatbot using Google Gemini"""
    
    def __init__(self):
        self.knowledge = HEALTH_KNOWLEDGE
    
    def generate_response(self, user_message: str, user_context: Dict = None) -> Tuple[str, List[str]]:
        """Generate chatbot response using Gemini"""
        
        # Get relevant context from knowledge base
        relevant_docs = simple_keyword_search(user_message, self.knowledge, top_k=3)
        
        # Build context string
        if relevant_docs:
            context = "\n\n".join([f"[{i+1}] {doc}" for i, doc in enumerate(relevant_docs)])
        else:
            context = "No specific information found in knowledge base. Please provide general health advice."
        
        # Add user health context if available
        user_info = ""
        if user_context:
            user_info = "\n**User Health Profile:**\n"
            if "conditions" in user_context:
                user_info += f"Conditions: {', '.join(user_context['conditions'])}\n"
            if "bmi" in user_context:
                user_info += f"BMI: {user_context['bmi']}\n"
        
        # Create prompt with safety guardrails
        system_instructions = """You are NutriFit AI, a helpful health and nutrition assistant. 

**CRITICAL SAFETY RULES:**
1. NEVER prescribe medications or medical treatments
2. NEVER diagnose medical conditions
3. ONLY provide general dietary and lifestyle advice
4. ALWAYS recommend consulting healthcare professionals for medical decisions
5. Base your answers on the provided context when available
6. If unsure, say you don't know
7. Be supportive, encouraging, and friendly
8. Keep responses concise but helpful

Your role is to provide evidence-based nutrition and fitness guidance."""

        full_prompt = f"""{system_instructions}

**Context from Knowledge Base:**
{context}
{user_info}

**User Question:**
{user_message}

**Instructions:**
Provide a helpful, friendly response. If the context contains relevant information, use it. Always encourage healthy habits and recommend consulting healthcare professionals for specific medical advice."""

        try:
            client = get_gemini_client()
            
            # Use types for config if available
            config = None
            if types:
                config = types.GenerateContentConfig(
                    temperature=0.7,
                    top_p=0.95,
                    top_k=40,
                    max_output_tokens=1024,
                )
            
            response = client.models.generate_content(
                model="gemini-flash-latest",
                contents=full_prompt,
                config=config
            )
            
            if response and response.text:
                answer = response.text
                return answer, relevant_docs
            else:
                raise Exception("Empty response from Gemini")
            
        except Exception as e:
            print(f"Gemini API Error: {str(e)}")
            return (
                "I'm having trouble processing your request right now. Please try again in a moment. For immediate medical concerns, please consult with a healthcare professional.",
                []
            )


# Global chatbot instance
_chatbot_instance = None


def get_chatbot():
    """Get or initialize the chatbot instance lazily"""
    global _chatbot_instance
    if _chatbot_instance is None:
        print("Initializing Simple Chatbot...")
        _chatbot_instance = SimpleChatbot()
        print("Chatbot initialized successfully!")
    return _chatbot_instance
