import pandas as pd
import numpy as np
import json
import os

CSV_PATH = os.path.join(os.path.dirname(__file__), "FSI_WILDFIRE_MERGED_CANDIDATE.csv")

print(f"Loading {CSV_PATH}...")
df = pd.read_csv(CSV_PATH)

print("\n--- SHAPE ---")
print(f"Rows: {df.shape[0]}, Columns: {df.shape[1]}")

print("\n--- COLUMNS AND TYPES ---")
for col, dtype in df.dtypes.items():
    print(f"  {col}: {dtype}")

print("\n--- FIRST 3 ROWS ---")
print(df.head(3).to_dict(orient="records"))

print("\n--- MISSING VALUES ---")
null_counts = df.isnull().sum()
for col, cnt in null_counts.items():
    if cnt > 0:
        print(f"  {col}: {cnt} ({cnt / len(df) * 100:.2f}%)")
if null_counts.sum() == 0:
    print("  None! (0 missing values)")

print("\n--- DUPLICATES ---")
dup_count = df.duplicated().sum()
print(f"Exact duplicates count: {dup_count}")

print("\n--- NUMERICAL SUMMARY ---")
print(df.describe().T[['count', 'mean', 'std', 'min', '25%', '50%', '75%', 'max']])

# Look for target columns or fire indicators
print("\n--- POTENTIAL TARGET COLUMNS ---")
potential_targets = [c for c in df.columns if any(w in c.lower() for w in ['fire', 'target', 'label', 'class', 'burn', 'risk', 'incident', 'present', 'occur', 'fsi'])]
for pt in potential_targets:
    print(f"Value counts for {pt}:")
    print(df[pt].value_counts(dropna=False).head(10))
    print()

# Check dates / temporal columns
date_cols = [c for c in df.columns if any(w in c.lower() for w in ['date', 'time', 'year', 'month', 'day'])]
print("\n--- TEMPORAL COLUMNS ---")
for dc in date_cols:
    print(f"Column '{dc}': min={df[dc].min()}, max={df[dc].max()}, unique={df[dc].nunique()}")

# Check geographic columns
geo_cols = [c for c in df.columns if any(w in c.lower() for w in ['lat', 'lon', 'x', 'y', 'state', 'dist'])]
print("\n--- GEOGRAPHIC COLUMNS ---")
for gc in geo_cols:
    if np.issubdtype(df[gc].dtype, np.number):
        print(f"Column '{gc}': min={df[gc].min()}, max={df[gc].max()}, mean={df[gc].mean():.4f}")
    else:
        print(f"Column '{gc}': unique={df[gc].nunique()}, sample={df[gc].unique()[:5]}")
