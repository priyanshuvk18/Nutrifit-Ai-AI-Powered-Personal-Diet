import re
from typing import Dict, Optional, Tuple
import pytesseract
from PIL import Image
import cv2
import numpy as np
from pdf2image import convert_from_path
import pdfplumber
from ..config import settings

# Set Tesseract path if specified
if settings.TESSERACT_CMD:
    pytesseract.pytesseract.tesseract_cmd = settings.TESSERACT_CMD


class MedicalOCR:
    """OCR processor for medical reports"""
    
    @staticmethod
    def preprocess_image(image_path: str) -> np.ndarray:
        """Preprocess image for better OCR results"""
        # Read image
        img = cv2.imread(image_path)
        
        # Convert to grayscale
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        
        # Apply thresholding
        gray = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)[1]
        
        # Noise removal
        gray = cv2.medianBlur(gray, 3)
        
        return gray
    
    @staticmethod
    def extract_from_image(image_path: str) -> str:
        """Extract text from image using Tesseract OCR"""
        try:
            # Preprocess image
            preprocessed = MedicalOCR.preprocess_image(image_path)
            
            # Perform OCR
            text = pytesseract.image_to_string(
                preprocessed,
                config='--psm 6 --oem 3'
            )
            return text
        except Exception as e:
            raise Exception(f"Error extracting text from image: {str(e)}")
    
    @staticmethod
    def extract_from_pdf_ocr(pdf_path: str) -> str:
        """Extract text from PDF using OCR"""
        try:
            # Convert PDF to images
            images = convert_from_path(pdf_path, dpi=300)
            
            extracted_text = ""
            for i, image in enumerate(images):
                # Save temporary image
                temp_path = f"temp_page_{i}.png"
                image.save(temp_path, 'PNG')
                
                # Extract text
                text = MedicalOCR.extract_from_image(temp_path)
                extracted_text += f"\n--- Page {i+1} ---\n{text}\n"
            
            return extracted_text
        except Exception as e:
            raise Exception(f"Error extracting text from PDF with OCR: {str(e)}")
    
    @staticmethod
    def extract_from_pdf_text(pdf_path: str) -> str:
        """Extract text from PDF using pdfplumber (for text-based PDFs)"""
        try:
            text = ""
            with pdfplumber.open(pdf_path) as pdf:
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n"
            return text
        except Exception as e:
            raise Exception(f"Error extracting text from PDF: {str(e)}")
    
    @staticmethod
    def extract_text(file_path: str, file_type: str) -> str:
        """Main extraction method"""
        if file_type in ['png', 'jpg', 'jpeg']:
            return MedicalOCR.extract_from_image(file_path)
        elif file_type == 'pdf':
            # Try text extraction first
            text = MedicalOCR.extract_from_pdf_text(file_path)
            
            # If no text found, use OCR
            if not text.strip():
                text = MedicalOCR.extract_from_pdf_ocr(file_path)
            
            return text
        else:
            raise ValueError(f"Unsupported file type: {file_type}")


class HealthMetricsExtractor:
    """Extract health metrics from text using regex patterns"""
    
    # Regex patterns for different health metrics
    PATTERNS = {
        # Blood Sugar
        'fasting_glucose': [
            r'fasting\s+glucose[:\s]*(\d+\.?\d*)\s*mg/dl',
            r'fasting\s+blood\s+sugar[:\s]*(\d+\.?\d*)',
            r'fbs[:\s]*(\d+\.?\d*)',
        ],
        'random_glucose': [
            r'random\s+glucose[:\s]*(\d+\.?\d*)\s*mg/dl',
            r'random\s+blood\s+sugar[:\s]*(\d+\.?\d*)',
            r'rbs[:\s]*(\d+\.?\d*)',
        ],
        'hba1c': [
            r'hba1c[:\s]*(\d+\.?\d*)\s*%?',
            r'glycated\s+hemoglobin[:\s]*(\d+\.?\d*)',
        ],
        
        # Cholesterol
        'total_cholesterol': [
            r'total\s+cholesterol[:\s]*(\d+\.?\d*)',
            r'cholesterol\s+total[:\s]*(\d+\.?\d*)',
        ],
        'hdl_cholesterol': [
            r'hdl[:\s]*(\d+\.?\d*)',
            r'hdl\s+cholesterol[:\s]*(\d+\.?\d*)',
        ],
        'ldl_cholesterol': [
            r'ldl[:\s]*(\d+\.?\d*)',
            r'ldl\s+cholesterol[:\s]*(\d+\.?\d*)',
        ],
        'triglycerides': [
            r'triglycerides[:\s]*(\d+\.?\d*)',
            r'tg[:\s]*(\d+\.?\d*)',
        ],
        
        # Blood Pressure
        'blood_pressure': [
            r'blood\s+pressure[:\s]*(\d+)/(\d+)',
            r'bp[:\s]*(\d+)/(\d+)',
        ],
        
        # Thyroid
        'tsh': [
            r'tsh[:\s]*(\d+\.?\d*)',
            r'thyroid\s+stimulating\s+hormone[:\s]*(\d+\.?\d*)',
        ],
        't3': [
            r't3[:\s]*(\d+\.?\d*)',
            r'triiodothyronine[:\s]*(\d+\.?\d*)',
        ],
        't4': [
            r't4[:\s]*(\d+\.?\d*)',
            r'thyroxine[:\s]*(\d+\.?\d*)',
        ],
        
        # Vitamins
        'vitamin_d': [
            r'vitamin\s+d[:\s]*(\d+\.?\d*)',
            r'25\s*-\s*oh\s+vitamin\s+d[:\s]*(\d+\.?\d*)',
        ],
        'vitamin_b12': [
            r'vitamin\s+b12[:\s]*(\d+\.?\d*)',
            r'b12[:\s]*(\d+\.?\d*)',
        ],
        
        # Other
        'hemoglobin': [
            r'hemoglobin[:\s]*(\d+\.?\d*)',
            r'hb[:\s]*(\d+\.?\d*)',
        ],
    }
    
    @staticmethod
    def extract_value(text: str, patterns: list) -> Optional[float]:
        """Extract numeric value using patterns"""
        text_lower = text.lower()
        for pattern in patterns:
            match = re.search(pattern, text_lower, re.IGNORECASE)
            if match:
                try:
                    return float(match.group(1))
                except (ValueError, IndexError):
                    continue
        return None
    
    @staticmethod
    def extract_blood_pressure(text: str) -> Tuple[Optional[int], Optional[int]]:
        """Extract blood pressure (systolic/diastolic)"""
        text_lower = text.lower()
        for pattern in HealthMetricsExtractor.PATTERNS['blood_pressure']:
            match = re.search(pattern, text_lower, re.IGNORECASE)
            if match:
                try:
                    systolic = int(match.group(1))
                    diastolic = int(match.group(2))
                    return systolic, diastolic
                except (ValueError, IndexError):
                    continue
        return None, None
    
    @staticmethod
    def extract_all_metrics(text: str) -> Dict[str, Optional[float]]:
        """Extract all health metrics from text"""
        metrics = {}
        
        # Extract regular metrics
        for metric_name, patterns in HealthMetricsExtractor.PATTERNS.items():
            if metric_name != 'blood_pressure':
                value = HealthMetricsExtractor.extract_value(text, patterns)
                metrics[metric_name] = value
        
        # Extract blood pressure separately
        systolic, diastolic = HealthMetricsExtractor.extract_blood_pressure(text)
        metrics['systolic_bp'] = systolic
        metrics['diastolic_bp'] = diastolic
        
        return metrics


def calculate_bmi(weight_kg: float, height_cm: float) -> float:
    """Calculate BMI"""
    height_m = height_cm / 100
    return round(weight_kg / (height_m ** 2), 2)
