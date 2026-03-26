from datetime import datetime, timedelta
from typing import List, Dict, Any, Tuple
from collections import defaultdict
import math
import statistics

class OutbreakDetector:
    """
    Advanced disease outbreak detection engine.
    Uses statistical methods including:
    - Moving Average + Z-Score for spike detection
    - Linear regression slope for trend detection
    - Velocity-based risk prediction
    """

    def __init__(self, window_days: int = 7, threshold_z: float = 2.0):
        self.window_days = window_days
        self.threshold_z = threshold_z

    def _calculate_trend(self, daily_counts: List[int]) -> float:
        """Calculate linear trend (slope) of daily counts"""
        if len(daily_counts) < 3:
            return 0.0
        
        n = len(daily_counts)
        x = list(range(n))
        y = daily_counts
        
        # Simple linear regression slope formula
        sum_x = sum(x)
        sum_y = sum(y)
        sum_xx = sum(i*i for i in x)
        sum_xy = sum(i*j for i, j in zip(x, y))
        
        numerator = (n * sum_xy) - (sum_x * sum_y)
        denominator = (n * sum_xx) - (sum_x ** 2)
        
        if denominator == 0:
            return 0.0
        return numerator / denominator

    def detect_spikes(self, reports: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Analyzes reports and generates alerts with predictive insights.
        """
        if not reports:
            return []

        # Group reports by location and disease
        grouped_data = defaultdict(list)
        for report in reports:
            key = (report['location'], report['disease_type'])
            grouped_data[key].append(report['reported_at'])

        alerts = []
        now = datetime.utcnow()

        for (location, disease), dates in grouped_data.items():
            dates.sort()
            
            # Daily counts for the last 30 days
            daily_counts = [0] * 31
            for d in dates:
                days_ago = (now - d).days
                if 0 <= days_ago <= 30:
                    daily_counts[30 - days_ago] += 1

            # Recent window (last 7 days) vs Baseline (previous 21 days)
            recent_counts = daily_counts[-7:]
            baseline_counts = daily_counts[:-7]
            
            avg_baseline = statistics.mean(baseline_counts) if baseline_counts else 0
            std_baseline = statistics.stdev(baseline_counts) if len(baseline_counts) > 1 else 0.1
            
            avg_recent = statistics.mean(recent_counts)
            
            # Z-Score Spike Detection
            z_score = (avg_recent - avg_baseline) / max(0.1, std_baseline)
            
            # Trend Detection (last 10 days)
            trend_slope = self._calculate_trend(daily_counts[-10:])
            
            if z_score >= self.threshold_z or (trend_slope > 0.5 and avg_recent > 2):
                risk_level = "low"
                if z_score > 5 or trend_slope > 2:
                    risk_level = "critical"
                elif z_score > 3 or trend_slope > 1:
                    risk_level = "high"
                elif z_score > 1.5 or trend_slope > 0:
                    risk_level = "medium"
                
                # Predictive insight
                prediction_pct = round(trend_slope * 100 / max(1, avg_recent), 1)
                trend_msg = f"increasing by {prediction_pct}%" if trend_slope > 0 else "gradually stabilizing"
                
                alerts.append({
                    "location": location,
                    "disease_type": disease,
                    "risk_level": risk_level,
                    "case_count": sum(recent_counts),
                    "detected_at": now,
                    "message": f"Trend Alert: {disease} cases in {location} are {trend_msg}. Based on current data, spread likely to increase {prediction_pct}%." if trend_slope > 0 else 
                               f"Unusual spike in {disease} cases in {location} detected!",
                    "metadata": {
                        "z_score": round(z_score, 2),
                        "trend_slope": round(trend_slope, 2),
                        "prediction_increase": prediction_pct
                    }
                })

        return alerts
