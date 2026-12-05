# Neuro-Play ML Dataset Directory

Place your dementia / cognitive aging datasets inside this folder (`packages/ml/data/`).

## Supported Formats
- `.csv` (e.g., OASIS Longitudinal, Kaggle Alzheimer's Disease Dataset, ADNI subsets)
- `.xlsx` / `.xls`
- `.json`
- `.parquet`

## Automatically Detected Columns
`packages/ml/train.py` automatically detects clinical and behavioral columns:
- **Reaction Time / Processing Speed**: columns containing `speed`, `rt`, `reaction`, `time`, `latency`
- **Cognitive Scores**: columns containing `mmse`, `moca`, `memory`, `acc`, `score`
- **Clinical Labels (for ROC-AUC & Accuracy benchmarking)**: columns containing `diagnosis`, `group`, `class`, `demented`, `cdr`

## How to Train
Drop your file here (for example `packages/ml/data/oasis_longitudinal.csv`) and run:

```powershell
.\.venv\Scripts\python -m packages.ml.train
```

Or specify a path explicitly:

```powershell
.\.venv\Scripts\python -m packages.ml.train --data-path "packages/ml/data/your_dataset.csv"
.\.venv\Scripts\python -m packages.ml.evaluate
```

The calibrated priors, Isolation Forest quality filter metadata, and cross-validated benchmark metrics are saved to `packages/ml/trained_model.json`.
