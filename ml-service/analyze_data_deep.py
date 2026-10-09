import pandas as pd
import numpy as np
import os

CSV_PATH = os.path.join(os.path.dirname(__file__), "FSI_WILDFIRE_MERGED_CANDIDATE.csv")
df = pd.read_csv(CSV_PATH)

print(f"Total rows: {len(df)}")
print("\n--- SAMPLE TYPES ---")
print(df['sample_type'].value_counts(dropna=False))

print("\n--- TARGET BALANCE ---")
print(df['target'].value_counts(dropna=False))

print("\n--- TARGET VS SAMPLE_TYPE ---")
print(pd.crosstab(df['sample_type'], df['target']))

print("\n--- LAT / LON IN POSITIVE VS NEGATIVE SAMPLES ---")
# Observed fire rows have INSIDE_X (lon) and INSIDE_Y (lat)
# Background rows have Longitude and Latitude
df['unified_lat'] = df['INSIDE_Y'].combine_first(df['Latitude'])
df['unified_lon'] = df['INSIDE_X'].combine_first(df['Longitude'])

print("Missing in unified_lat:", df['unified_lat'].isnull().sum())
print("Missing in unified_lon:", df['unified_lon'].isnull().sum())
print("Lat range:", df['unified_lat'].min(), "to", df['unified_lat'].max())
print("Lon range:", df['unified_lon'].min(), "to", df['unified_lon'].max())

print("\n--- EVENT DATE TEMPORAL DISTRIBUTION ---")
df['event_date_dt'] = pd.to_datetime(df['event_date'])
print("Min date:", df['event_date_dt'].min())
print("Max date:", df['event_date_dt'].max())
print("Year distribution:")
print(df['event_date_dt'].dt.year.value_counts().sort_index())
print("\nTarget by Year:")
print(pd.crosstab(df['event_date_dt'].dt.year, df['target']))

print("\n--- FEATURES AVAILABLE ACROSS ALL SAMPLES (Count non-null in target 0 vs target 1) ---")
core_features = [
    'temperature', 'humidity', 'windSpeed', 'windDirection', 
    'rainfall', 'elevation', 'NDVI'
]
for feat in core_features:
    print(f"\nFeature: {feat}")
    print(f"  Target 0 (n={len(df[df.target==0])}): nulls={df[df.target==0][feat].isnull().sum()}, mean={df[df.target==0][feat].mean():.2f}, std={df[df.target==0][feat].std():.2f}")
    print(f"  Target 1 (n={len(df[df.target==1])}): nulls={df[df.target==1][feat].isnull().sum()}, mean={df[df.target==1][feat].mean():.2f}, std={df[df.target==1][feat].std():.2f}")

print("\n--- PERCENTILES / OUTLIERS FOR CORE NUMERIC FEATURES ---")
print(df[core_features].describe(percentiles=[0.01, 0.05, 0.25, 0.5, 0.75, 0.95, 0.99]).T)
