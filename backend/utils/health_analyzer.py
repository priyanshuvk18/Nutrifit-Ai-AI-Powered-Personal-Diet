from typing import Dict
from ..schemas import HealthMetrics


# Normal ranges for health metrics
NORMAL_RANGES = {
    'fasting_glucose': (70, 100),  # mg/dL
    'random_glucose': (70, 140),  # mg/dL
    'hba1c': (4.0, 5.6),  # %
    'total_cholesterol': (0, 200),  # mg/dL
    'hdl_cholesterol': (40, float('inf')),  # mg/dL (higher is better)
    'ldl_cholesterol': (0, 100),  # mg/dL
    'triglycerides': (0, 150),  # mg/dL
    'systolic_bp': (90, 120),  # mmHg
    'diastolic_bp': (60, 80),  # mmHg
    'tsh': (0.4, 4.0),  # mIU/L
    't3': (80, 200),  # ng/dL
    't4': (5.0, 12.0),  # μg/dL
    'vitamin_d': (30, 100),  # ng/mL
    'vitamin_b12': (200, 900),  # pg/mL
    'hemoglobin': (12.0, 16.0),  # g/dL (varies by gender)
    'bmi': (18.5, 24.9),
}


def flag_abnormal_values(metrics: HealthMetrics) -> Dict[str, bool]:
    """Flag abnormal values based on normal ranges"""
    abnormal_flags = {}
    
    for metric_name, (min_val, max_val) in NORMAL_RANGES.items():
        metric_value = getattr(metrics, metric_name, None)
        
        if metric_value is not None:
            is_abnormal = metric_value < min_val or metric_value > max_val
            abnormal_flags[metric_name] = is_abnormal
    
    return abnormal_flags


def calculate_risk_score(metrics: HealthMetrics, abnormal_flags: Dict[str, bool]) -> str:
    """Calculate overall health risk level"""
    if not abnormal_flags:
        return "low"
    
    # Count abnormal values
    abnormal_count = sum(1 for is_abnormal in abnormal_flags.values() if is_abnormal)
    total_metrics = len(abnormal_flags)
    
    # Calculate percentage
    abnormal_percentage = (abnormal_count / total_metrics) * 100 if total_metrics > 0 else 0
    
    # High-risk conditions
    high_risk_conditions = []
    
    # Check for critical conditions
    if metrics.fasting_glucose and metrics.fasting_glucose > 126:
        high_risk_conditions.append("diabetes_risk")
    
    if metrics.hba1c and metrics.hba1c > 6.5:
        high_risk_conditions.append("diabetes_confirmed")
    
    if metrics.systolic_bp and metrics.systolic_bp > 140:
        high_risk_conditions.append("hypertension")
    
    if metrics.total_cholesterol and metrics.total_cholesterol > 240:
        high_risk_conditions.append("high_cholesterol")
    
    if metrics.bmi and metrics.bmi > 30:
        high_risk_conditions.append("obesity")
    
    # Determine risk level
    if len(high_risk_conditions) >= 2 or abnormal_percentage > 50:
        return "high"
    elif len(high_risk_conditions) == 1 or abnormal_percentage > 25:
        return "medium"
    else:
        return "low"


def get_health_recommendations(metrics: HealthMetrics, risk_level: str) -> str:
    """Get basic health recommendations"""
    recommendations = []
    
    if metrics.fasting_glucose and metrics.fasting_glucose > 100:
        recommendations.append("Monitor blood sugar levels regularly")
        recommendations.append("Reduce sugar and refined carbohydrate intake")
    
    if metrics.systolic_bp and metrics.systolic_bp > 130:
        recommendations.append("Reduce sodium intake")
        recommendations.append("Engage in regular cardiovascular exercise")
    
    if metrics.total_cholesterol and metrics.total_cholesterol > 200:
        recommendations.append("Limit saturated fats and trans fats")
        recommendations.append("Increase fiber intake")
    
    if metrics.bmi and metrics.bmi > 25:
        recommendations.append("Focus on weight management")
        recommendations.append("Maintain a calorie-controlled diet")
    
    if metrics.vitamin_d and metrics.vitamin_d < 30:
        recommendations.append("Increase vitamin D intake (sunlight exposure, supplements)")
        
    if metrics.vitamin_b12 and metrics.vitamin_b12 < 200:
        recommendations.append("Increase vitamin B12 intake (meat, dairy, or supplements)")
        
    if metrics.hemoglobin and metrics.hemoglobin < 12:
        recommendations.append("Increase iron-rich foods (spinach, red meat, lentils) to improve hemoglobin")
    
    if not recommendations:
        recommendations.append("Maintain current healthy lifestyle")
        recommendations.append("Continue regular health check-ups")
    
    return "\n".join(f"• {rec}" for rec in recommendations)
