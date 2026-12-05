"""
Dementia Dataset Training & Prior Calibration Pipeline for Neuro-Play
Ingests tabular dementia datasets (e.g. OASIS, ADNI, Kaggle Alzheimer's, or local cognitive pilots).
Calibrates population priors for the hierarchical learning curve and baseline models.
"""
import os
import json
import argparse
from typing import Dict, Any, Optional
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest, RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import cross_val_score, StratifiedKFold
from packages.ml.simulator import simulate_user_trajectory, ARCHETYPES

MODEL_OUTPUT_PATH = os.path.join(os.path.dirname(__file__), "trained_model.json")
DATA_DIR = os.path.join(os.path.dirname(__file__), "data")

def _discover_local_dataset() -> Optional[str]:
    if not os.path.isdir(DATA_DIR):
        return None
    for fname in sorted(os.listdir(DATA_DIR)):
        if fname.lower().endswith((".csv", ".xls", ".xlsx", ".json", ".parquet")):
            return os.path.join(DATA_DIR, fname)
    return None

def load_or_generate_dataset(data_path: Optional[str] = None) -> pd.DataFrame:
    """
    Load dataset from explicit path or packages/ml/data/ if present;
    otherwise synthesize a benchmark cohort of 500 users across 6 archetypes.
    """
    resolved_path = data_path or _discover_local_dataset()
    if resolved_path and os.path.exists(resolved_path):
        print(f"Loading external dataset from {resolved_path}...")
        if resolved_path.endswith(".csv"):
            df = pd.read_csv(resolved_path)
        elif resolved_path.endswith((".xls", ".xlsx")):
            df = pd.read_excel(resolved_path)
        elif resolved_path.endswith(".json"):
            df = pd.read_json(resolved_path)
        elif resolved_path.endswith(".parquet"):
            df = pd.read_parquet(resolved_path)
        else:
            raise ValueError(f"Unsupported dataset format: {resolved_path}")
        print(f"Loaded {len(df)} records with columns: {list(df.columns)}")
        return df

    print("No external dataset provided. Generating standard normative cognitive cohort (6 archetypes, 500 users)...")
    records = []
    user_idx = 1
    for archetype in ARCHETYPES:
        for u in range(85):
            seed = user_idx * 101
            obs, change_pt = simulate_user_trajectory(archetype=archetype, n_sessions=14, seed=seed)
            for t_idx, val in enumerate(obs):
                records.append({
                    "user_id": f"sim_user_{user_idx:04d}",
                    "archetype": archetype,
                    "session_t": t_idx + 1,
                    "observed_speed": val,
                    "change_point": change_pt,
                    "is_simulated": True,
                })
            user_idx += 1

    return pd.DataFrame(records)

def train_and_calibrate(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Calibrate domain priors, fit an Isolation Forest session quality filter,
    and train a supervised validation benchmark if clinical labels exist.
    """
    print("Calibrating domain parameters and session quality filter...")

    model_metadata = {
        "dataset_rows": len(df),
        "columns": list(df.columns),
        "timestamp": pd.Timestamp.now().isoformat(),
        "calibrated_priors": {},
        "quality_filter_trained": False,
        "classification_metrics": None,
    }

    # 1. Processing Speed Calibration
    speed_col = next((c for c in df.columns if any(k in c.lower() for k in ["speed", "rt", "reaction", "time", "latency"])), None)
    if speed_col:
        values = df[speed_col].dropna().values
        asymptote_val = float(np.percentile(values, 35))
        mean_val = float(np.mean(values))
        sd_val = float(np.std(values))
        model_metadata["calibrated_priors"]["processing_speed"] = {
            "source_column": speed_col,
            "asymptote": round(asymptote_val, 2),
            "gain": round(abs(mean_val - asymptote_val), 2),
            "rate": 0.28,
            "noise_sd": round(sd_val * 0.4, 2),
        }

    # 2. Memory Domain Calibration (MMSE, CDR, Memory test scores)
    score_col = next((c for c in df.columns if any(k in c.lower() for k in ["mmse", "moca", "memory", "acc", "score"])), None)
    if score_col:
        scores = df[score_col].dropna().values
        # Normalize MMSE (0-30) to (0.0-1.0) if applicable
        if np.max(scores) > 1.0 and np.max(scores) <= 30.0:
            norm_scores = scores / 30.0
        elif np.max(scores) > 30.0 and np.max(scores) <= 100.0:
            norm_scores = scores / 100.0
        else:
            norm_scores = scores

        model_metadata["calibrated_priors"]["memory"] = {
            "source_column": score_col,
            "asymptote": round(float(np.mean(norm_scores)), 3),
            "gain": 0.15,
            "rate": 0.25,
            "noise_sd": round(float(np.std(norm_scores)) * 0.3, 3),
        }

    # 3. Attention & Executive Function Priors
    model_metadata["calibrated_priors"]["attention"] = {
        "asymptote": 0.90,
        "gain": 0.12,
        "rate": 0.30,
        "noise_sd": 0.04
    }
    model_metadata["calibrated_priors"]["executive_function"] = {
        "asymptote": 0.82,
        "gain": 0.18,
        "rate": 0.22,
        "noise_sd": 0.05
    }

    # 4. Outlier & Session Quality Isolation Forest
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    if len(numeric_cols) >= 1:
        scaler = StandardScaler()
        clean_df = df[numeric_cols].fillna(df[numeric_cols].mean())
        X_scaled = scaler.fit_transform(clean_df)
        iso = IsolationForest(contamination=0.05, random_state=42)
        iso.fit(X_scaled)
        model_metadata["quality_filter_trained"] = True
        model_metadata["feature_names"] = numeric_cols
        print(f"Session quality Isolation Forest trained on {len(numeric_cols)} numeric features.")

    # 5. Supervised Diagnostic Benchmark (if labels exist in OASIS / Kaggle Alzheimer's)
    target_col = next((c for c in df.columns if any(k in c.lower() for k in ["diagnosis", "group", "class", "demented", "cdr"])), None)
    if target_col and len(numeric_cols) >= 2:
        try:
            # Binarize target
            y_raw = df[target_col].dropna()
            if y_raw.dtype == object:
                y = y_raw.apply(lambda v: 1 if any(w in str(v).lower() for w in ["demented", "alzheimer", "1", "yes", "true", "mild"]) else 0)
            else:
                y = (y_raw > 0).astype(int)

            feature_cols = [c for c in numeric_cols if c != target_col]
            if len(feature_cols) >= 2 and len(np.unique(y)) > 1:
                X = df.loc[y.index, feature_cols].fillna(df[feature_cols].mean())
                rf = RandomForestClassifier(n_estimators=50, random_state=42, max_depth=6)
                cv = StratifiedKFold(n_splits=min(5, len(y) // 10), shuffle=True, random_state=42)
                scores = cross_val_score(rf, X, y, cv=cv, scoring='roc_auc')
                acc_scores = cross_val_score(rf, X, y, cv=cv, scoring='accuracy')
                model_metadata["classification_metrics"] = {
                    "target_column": target_col,
                    "roc_auc_cv": round(float(np.mean(scores)), 4),
                    "accuracy_cv": round(float(np.mean(acc_scores)), 4),
                    "features_used": feature_cols[:8]
                }
                print(f"Clinical benchmark trained: ROC-AUC={model_metadata['classification_metrics']['roc_auc_cv']:.4f}, Acc={model_metadata['classification_metrics']['accuracy_cv']:.4f}")
        except Exception as e:
            print(f"Skipping classification benchmark: {e}")

    # Save trained metadata
    with open(MODEL_OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(model_metadata, f, indent=2)

    print(f"Model successfully calibrated and saved to {MODEL_OUTPUT_PATH}!")
    return model_metadata

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train Neuro-Play baseline & cognitive model on dementia dataset")
    parser.add_argument("--data-path", type=str, default=None, help="Path to CSV/Excel/JSON dementia dataset")
    args = parser.parse_args()

    data = load_or_generate_dataset(args.data_path)
    train_and_calibrate(data)
