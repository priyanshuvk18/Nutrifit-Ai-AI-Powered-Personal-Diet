from google import genai
try:
    from google.genai import types
except ImportError:
    types = None
import json
from typing import Dict, List, Tuple, Optional
from ..config import settings

# Lazy-load Gemini client
_client = None

def get_gemini_client():
    """Get or initialize Gemini client lazily"""
    global _client
    if _client is None:
        api_key = settings.GEMINI_API_KEY
        if not api_key:
            raise ValueError("Gemini API key not found. Please set GEMINI_API_KEY in your .env file.")
        print(f"Initializing Gemini client (google-genai) for report analysis...")
        _client = genai.Client(api_key=api_key)
    return _client

class MedicalReportAnalyzer:
    """Analyze full medical report text using Google Gemini"""
    
    @staticmethod
    def create_analysis_prompt(extracted_text: str) -> str:
        """Create prompt for full report analysis"""
        
        prompt = f"""You are an expert medical data analyst. Analyze the following extracted text from a medical report and provide a detailed summary.

**Extracted Text:**
{extracted_text}

**Instructions:**
1. Identify all health markers found in the text.
2. Determine which values are LOW, HIGH, or NORMAL based on standard laboratory ranges.
3. List any specific DEFICIENCIES identified (e.g., Vitamin D deficiency, Iron deficiency).
4. Provide a professional, easy-to-understand summary of the overall health status.
5. Highlight critical issues that need immediate attention.

**Output JSON Structure:**
{{
  "summary": "A comprehensive summary of the report in 3-4 sentences.",
  "findings": [
    {{
      "marker": "Hemoglobin",
      "value": "11.5 g/dL",
      "status": "LOW",
      "range": "12.0 - 16.0 g/dL",
      "note": "Slightly below normal, may indicate mild anemia."
    }}
  ],
  "deficiencies": ["Vitamin D", "Iron"],
  "critical_alerts": ["Fasting blood sugar is very high (250 mg/dL)"],
  "recommendations": ["Consult a doctor about anemia", "Increase vitamin D intake"]
}}
"""
        return prompt

    @classmethod
    def analyze_text(cls, extracted_text: str) -> Dict:
        """Process report text using Gemini"""
        if not extracted_text or len(extracted_text.strip()) < 10:
            return cls.get_fallback_analysis()
            
        prompt = cls.create_analysis_prompt(extracted_text)
        
        try:
            client = get_gemini_client()
            
            config = None
            if types:
                config = types.GenerateContentConfig(
                    temperature=0.2,
                    top_p=0.95,
                    max_output_tokens=2048,
                    response_mime_type="application/json"
                )
            
            response = client.models.generate_content(
                model="gemini-flash-latest",
                contents=prompt,
                config=config
            )
            
            if not response or not response.text:
                 raise Exception("Gemini returned empty response")
            
            analysis_data = json.loads(response.text)
            return analysis_data
            
        except Exception as e:
            print(f"Gemini Report Analysis Error: {str(e)}")
            return cls.get_fallback_analysis()

    @staticmethod
    def get_fallback_analysis() -> Dict:
        """Fallback analysis if tool fails or text is empty"""
        return {
            "summary": "The system was unable to perform a detailed AI analysis of the report text. Please refer to the extracted metrics below.",
            "findings": [],
            "deficiencies": [],
            "critical_alerts": [],
            "recommendations": ["Please manually review your report with a healthcare professional."]
        }
