"""
ML Package for PS26003:
- Personal baseline learning-curve modeling
- Change detection (EWMA, CUSUM, Bayesian change point)
- Synthetic user simulator (6 archetypes)
- Model evaluation harness
"""
import yaml
import os

PRIORS_PATH = os.path.join(os.path.dirname(__file__), "priors.yaml")

def load_priors():
    with open(PRIORS_PATH, "r", encoding="utf-8") as f:
        return yaml.safe_load(f)
