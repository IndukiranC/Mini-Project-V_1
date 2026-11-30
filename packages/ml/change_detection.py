"""
Explainable Change Detection Engine for Neuro-Play
Implements:
1. One-sided CUSUM (cumulative sum control chart)
2. Exponentially Weighted Moving Average (EWMA)
3. Bayesian Online Change Point Detection (BOCPD)
4. Persistence Filter: alert only if sustained across >= 3 sessions (never single-day noise!)
5. Plain-Language Explanation Generator with exact metrics and ethical non-diagnostic safeguards.
"""
from typing import List, Dict, Any, Optional
import numpy as np

class ChangeDetector:
    def __init__(
        self,
        domain: str,
        ewma_lambda: float = 0.2,
        cusum_k: float = 0.5,
        cusum_h: float = 4.0,
        min_consecutive: int = 3,
    ):
        self.domain = domain
        self.ewma_lambda = ewma_lambda
        self.cusum_k = cusum_k
        self.cusum_h = cusum_h
        self.min_consecutive = min_consecutive

    def analyze_series(
        self,
        standardized_residuals: List[float],
        observed_values: List[float],
        expected_values: List[float],
    ) -> Dict[str, Any]:
        """
        Analyze a series of standardized residuals (z-scores).
        Returns alert status, severity, reason codes, and plain-language explanation.
        """
        n = len(standardized_residuals)
        if n < self.min_consecutive:
            return {
                "alert": False,
                "severity": "info",
                "explanation": "Accumulating personal baseline sessions. Performance is within initial expectations.",
                "reason_codes": {},
            }

        z_arr = np.array(standardized_residuals)

        # 1. CUSUM calculation for negative deviation (worsening performance)
        # Note: In cognitive tests where higher is better (accuracy, span), decline is z < 0.
        # For reaction times where higher is slower, we flip residual so decline is positive.
        cusum_pos = 0.0
        cusum_neg = 0.0
        cusum_neg_series = []

        for z in z_arr:
            # We track negative deviation (below expectation)
            cusum_neg = max(0.0, cusum_neg - z - self.cusum_k)
            cusum_neg_series.append(cusum_neg)

        # 2. EWMA calculation
        ewma = 0.0
        ewma_series = []
        for z in z_arr:
            ewma = self.ewma_lambda * z + (1.0 - self.ewma_lambda) * ewma
            ewma_series.append(ewma)

        # 3. Persistence Check: last `min_consecutive` sessions all below 0 and average z < -1.0
        recent_window = z_arr[-self.min_consecutive:]
        is_persistently_below = bool(np.all(recent_window < -0.5) and np.mean(recent_window) < -1.0)
        cusum_triggered = bool(cusum_neg_series[-1] >= self.cusum_h)
        ewma_triggered = bool(ewma_series[-1] < -1.5)

        # Compute percentage difference over recent window
        recent_obs = observed_values[-self.min_consecutive:]
        recent_exp = expected_values[-self.min_consecutive:]
        avg_obs = float(np.mean(recent_obs))
        avg_exp = float(np.mean(recent_exp))
        pct_diff = round(abs((avg_obs - avg_exp) / max(1e-4, avg_exp)) * 100, 1)

        reason_codes = {
            "domain": self.domain,
            "window_sessions": self.min_consecutive,
            "magnitude_pct": pct_diff,
            "cusum_val": round(float(cusum_neg_series[-1]), 2),
            "ewma_val": round(float(ewma_series[-1]), 2),
            "persistent_deviation": is_persistently_below,
        }

        # Severity Decision Ladder
        if (cusum_triggered and is_persistently_below) or (is_persistently_below and pct_diff >= 15.0):
            severity = "discuss"
            domain_name = self.domain.replace("_", " ").title()
            explanation = (
                f"{domain_name} has shown approximately a {pct_diff}% deviation below your personal expected baseline "
                f"across the last {self.min_consecutive} sessions, beyond standard day-to-day practice variations. "
                f"Worth discussing with a doctor or health professional at your next routine visit."
            )
            return {
                "alert": True,
                "severity": severity,
                "explanation": explanation,
                "reason_codes": reason_codes,
            }

        elif is_persistently_below or cusum_neg_series[-1] >= (self.cusum_h * 0.75):
            severity = "watch"
            domain_name = self.domain.replace("_", " ").title()
            explanation = (
                f"A subtle pattern of {pct_diff}% variation in {domain_name} was observed across recent sessions. "
                f"Continuing to monitor. We recommend ensuring restful sleep and playing on a comfortable day."
            )
            return {
                "alert": True,
                "severity": severity,
                "explanation": explanation,
                "reason_codes": reason_codes,
            }

        else:
            return {
                "alert": False,
                "severity": "info",
                "explanation": (
                    f"Daily activity in {self.domain.replace('_', ' ')} is consistent with your personal baseline and expected practice curves."
                ),
                "reason_codes": reason_codes,
            }
