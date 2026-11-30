"""
Personal Baseline Learning-Curve Engine for Neuro-Play
Models cognitive trajectories per user and domain:
    y(session t) = asymptote - gain * exp(-rate * t) + noise
Explicitly accounts for practice effects so familiarity gains are expected and never flagged as anomalies.
"""
import math
from typing import Dict, Any, List, Tuple, Optional
import numpy as np
from scipy.optimize import curve_fit

DOMAINS = [
    "memory",
    "attention",
    "processing_speed",
    "working_memory",
    "executive_function"
]

def exponential_learning_curve(t: np.ndarray, asymptote: float, gain: float, rate: float) -> np.ndarray:
    """Standard negative exponential learning curve."""
    return asymptote - gain * np.exp(-rate * t)

class BaselineModel:
    def __init__(self, domain: str, priors: Optional[Dict[str, float]] = None):
        self.domain = domain
        self.priors = priors or {
            "asymptote": 0.85,
            "gain": 0.15,
            "rate": 0.25,
            "noise_sd": 0.08,
        }
        self.params = dict(self.priors)
        self.session_count = 0

    def fit(self, sessions_t: List[int], observed_y: List[float]) -> Dict[str, float]:
        """
        Fit learning curve to user's historical sessions.
        With few sessions (<4), uses empirical Bayes regularization leaning on priors.
        With more sessions, converges to personalized parameters.
        """
        n = len(sessions_t)
        self.session_count = n

        if n < 3:
            # Cold start: lean directly on population priors
            return self.params

        t_arr = np.array(sessions_t, dtype=float)
        y_arr = np.array(observed_y, dtype=float)

        try:
            # Initial guess from priors
            p0 = [self.priors["asymptote"], self.priors["gain"], self.priors["rate"]]
            bounds = (
                [0.0, 0.0, 0.01],
                [1000.0, 500.0, 2.0]
            )

            popt, _ = curve_fit(
                exponential_learning_curve,
                t_arr,
                y_arr,
                p0=p0,
                bounds=bounds,
                maxfev=2000
            )

            # Empirical Bayes blending: weight of prior decreases as 1 / sqrt(n)
            weight_prior = max(0.1, 1.0 / math.sqrt(n))
            weight_data = 1.0 - weight_prior

            asymptote = weight_prior * self.priors["asymptote"] + weight_data * popt[0]
            gain = weight_prior * self.priors["gain"] + weight_data * popt[1]
            rate = weight_prior * self.priors["rate"] + weight_data * popt[2]

            # Estimate residual standard deviation
            preds = exponential_learning_curve(t_arr, asymptote, gain, rate)
            residuals = y_arr - preds
            noise_sd = float(np.std(residuals)) if len(residuals) > 1 else self.priors["noise_sd"]
            noise_sd = max(0.01, noise_sd)

            self.params = {
                "asymptote": float(asymptote),
                "gain": float(gain),
                "rate": float(rate),
                "noise_sd": float(noise_sd),
            }
        except Exception:
            # Graceful fallback to prior if curve fit encounters non-convergence
            pass

        return self.params

    def predict(self, session_t: int) -> Dict[str, float]:
        """
        Predict expected score and 95% prediction interval for session_t.
        """
        expected = float(exponential_learning_curve(
            np.array([session_t]),
            self.params["asymptote"],
            self.params["gain"],
            self.params["rate"]
        )[0])

        sd = self.params.get("noise_sd", 0.08)
        return {
            "session_t": session_t,
            "expected": expected,
            "lower_bound": expected - 1.96 * sd,
            "upper_bound": expected + 1.96 * sd,
            "predicted_sd": sd,
        }

    def compute_residual_z(self, session_t: int, observed_value: float) -> float:
        """Standardized residual z = (observed - expected) / predicted_sd."""
        pred = self.predict(session_t)
        z = (observed_value - pred["expected"]) / max(1e-4, pred["predicted_sd"])
        return float(z)
