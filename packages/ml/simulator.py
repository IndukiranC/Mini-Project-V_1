"""
Synthetic User Simulator for Neuro-Play
Generates realistic cognitive aging profiles, learning curves, and noise.
Used for honest benchmarking and validation.
Archetypes:
1. healthy_stable: Flat or modest learning, steady performance.
2. healthy_improving: Strong familiarity practice curve (learning gains).
3. mild_gradual_decline: Subtle multi-week downward trend.
4. abrupt_decline: Sharp step-change after a specific session (e.g. post-stroke or acute event).
5. fluctuating_healthy: Brief dips that recover (sleep/fatigue).
6. noisy_device_user: High touch jitter and sensor noise.
"""
from typing import List, Dict, Any, Tuple, Optional
import numpy as np

ARCHETYPES = [
    "healthy_stable",
    "healthy_improving",
    "mild_gradual_decline",
    "abrupt_decline",
    "fluctuating_healthy",
    "noisy_device_user",
]

def simulate_user_trajectory(
    archetype: str = "healthy_improving",
    n_sessions: int = 20,
    seed: int = 42,
    domain: str = "processing_speed"
) -> Tuple[List[float], Optional[int]]:
    """
    Simulate a series of observed domain values.
    Returns (observed_values, ground_truth_change_point_index).
    """
    rng = np.random.default_rng(seed)
    t = np.arange(1, n_sessions + 1)

    # Base parameters for learning curve
    if domain == "processing_speed":
        # Reaction time in ms: decreases with practice
        asymptote = 620.0
        gain = 120.0
        rate = 0.25
        base_curve = asymptote + gain * np.exp(-rate * t) # Starts slower, speeds up
        noise_scale = 35.0
        change_point = None

        if archetype == "healthy_stable":
            observed = asymptote + rng.normal(0, noise_scale, n_sessions)

        elif archetype == "healthy_improving":
            observed = base_curve + rng.normal(0, noise_scale, n_sessions)

        elif archetype == "mild_gradual_decline":
            change_point = 8
            decline_slope = 15.0 # Slows down by 15ms per session after session 8
            decline = np.maximum(0, t - change_point) * decline_slope
            observed = base_curve + decline + rng.normal(0, noise_scale, n_sessions)

        elif archetype == "abrupt_decline":
            change_point = 10
            step_penalty = np.where(t >= change_point, 180.0, 0.0)
            observed = base_curve + step_penalty + rng.normal(0, noise_scale, n_sessions)

        elif archetype == "fluctuating_healthy":
            # Temporary dip at sessions 7-8 that fully resolves
            dip = np.where((t >= 7) & (t <= 8), 120.0, 0.0)
            observed = base_curve + dip + rng.normal(0, noise_scale, n_sessions)

        elif archetype == "noisy_device_user":
            observed = base_curve + rng.normal(0, noise_scale * 2.5, n_sessions)

        else:
            observed = base_curve + rng.normal(0, noise_scale, n_sessions)

    else:
        # Standard accuracy / cognitive score (0.0 to 1.0)
        asymptote = 0.85
        gain = 0.20
        rate = 0.30
        base_curve = asymptote - gain * np.exp(-rate * t)
        noise_scale = 0.05
        change_point = None

        if archetype == "healthy_stable":
            observed = asymptote + rng.normal(0, noise_scale, n_sessions)

        elif archetype == "healthy_improving":
            observed = base_curve + rng.normal(0, noise_scale, n_sessions)

        elif archetype == "mild_gradual_decline":
            change_point = 8
            decline = np.maximum(0, t - change_point) * 0.03
            observed = base_curve - decline + rng.normal(0, noise_scale, n_sessions)

        elif archetype == "abrupt_decline":
            change_point = 10
            step_penalty = np.where(t >= change_point, 0.25, 0.0)
            observed = base_curve - step_penalty + rng.normal(0, noise_scale, n_sessions)

        elif archetype == "fluctuating_healthy":
            dip = np.where((t >= 7) & (t <= 8), 0.18, 0.0)
            observed = base_curve - dip + rng.normal(0, noise_scale, n_sessions)

        elif archetype == "noisy_device_user":
            observed = base_curve + rng.normal(0, noise_scale * 2.5, n_sessions)

        else:
            observed = base_curve + rng.normal(0, noise_scale, n_sessions)

    return [float(x) for x in observed], change_point
