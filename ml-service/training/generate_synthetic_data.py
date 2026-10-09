import os
import numpy as np
import pandas as pd

def generate_wildfire_dataset(n_samples: int = 3000, seed: int = 42) -> pd.DataFrame:
    """
    Generates physically consistent synthetic wildfire risk training data.
    Correlations reflect Canadian Forest Fire Weather Index (FWI) dynamics.
    """
    np.random.seed(seed)

    # 1. Ambient Temperature (10°C to 46°C)
    temperature = np.random.normal(loc=28.0, scale=7.0, size=n_samples)
    temperature = np.clip(temperature, 10.0, 46.0)

    # 2. Relative Humidity (5% to 85%, negatively correlated with temperature)
    base_humidity = 70.0 - 1.1 * temperature + np.random.normal(0, 10.0, n_samples)
    humidity = np.clip(base_humidity, 5.0, 85.0)

    # 3. Wind Speed (Weibull distribution skewed towards 10-35 km/h gusts up to 65)
    wind_speed = np.random.weibull(a=1.8, size=n_samples) * 18.0
    wind_speed = np.clip(wind_speed, 2.0, 65.0)

    # 4. Rainfall (Zero-inflated: 70% zero, 30% positive rain up to 35mm)
    rain_mask = np.random.binomial(1, 0.25, size=n_samples)
    rain_amount = np.random.exponential(scale=6.0, size=n_samples) * rain_mask
    rainfall = np.clip(rain_amount, 0.0, 40.0)

    # 5. Drought Index (100 to 750, high when hot and dry)
    drought_base = 250.0 + (temperature * 9.0) - (humidity * 3.5) - (rainfall * 12.0) + np.random.normal(0, 45.0, n_samples)
    drought_index = np.clip(drought_base, 80.0, 780.0)

    # 6. Soil Moisture (3% to 45%, negatively correlated with drought index)
    soil_moisture = 42.0 - (drought_index / 20.0) + (rainfall * 1.5) + np.random.normal(0, 3.5, n_samples)
    soil_moisture = np.clip(soil_moisture, 2.5, 45.0)

    # 7. NDVI Canopy Moisture Index (0.10 to 0.70)
    ndvi = 0.55 - (drought_index / 1600.0) + np.random.normal(0, 0.06, n_samples)
    ndvi = np.clip(ndvi, 0.12, 0.72)

    # 8. Historical Fire Count in sector (0 to 10)
    historical_fires = np.random.poisson(lam=2.0, size=n_samples)
    historical_fires = np.clip(historical_fires, 0, 10)

    # Target calculation: Nonlinear physical FWI combination
    # Fire spreads exponentially with wind, inversely with humidity, exacerbated by high temp & drought
    wind_effect = (wind_speed / 60.0) ** 1.3 * 28.0
    humidity_deficit = ((100.0 - humidity) / 100.0) ** 1.4 * 32.0
    temp_effect = (temperature / 45.0) * 22.0
    drought_effect = (drought_index / 750.0) * 16.0
    soil_deficit = ((40.0 - soil_moisture) / 40.0) * 8.0
    fuel_cure = (1.0 - ndvi) * 6.0
    rain_suppression = -np.minimum(rainfall * 5.0, 35.0)
    historical_bias = historical_fires * 0.8
    noise = np.random.normal(0, 2.5, n_samples)

    raw_score = (
        wind_effect +
        humidity_deficit +
        temp_effect +
        drought_effect +
        soil_deficit +
        fuel_cure +
        rain_suppression +
        historical_bias +
        noise
    )

    risk_score = np.clip(np.round(raw_score), 5, 100).astype(int)

    df = pd.DataFrame({
        "temperature": np.round(temperature, 2),
        "humidity": np.round(humidity, 2),
        "windSpeed": np.round(wind_speed, 2),
        "rainfall": np.round(rainfall, 2),
        "soilMoisture": np.round(soil_moisture, 2),
        "ndvi": np.round(ndvi, 3),
        "droughtIndex": np.round(drought_index, 1),
        "historicalFireCount": historical_fires,
        "riskScore": risk_score
    })

    return df

if __name__ == "__main__":
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    data_dir = os.path.join(base_dir, "data")
    os.makedirs(data_dir, exist_ok=True)
    out_path = os.path.join(data_dir, "wildfire_training_data.csv")

    print(f"Generating synthetic wildfire dataset...")
    df = generate_wildfire_dataset(n_samples=3000)
    df.to_csv(out_path, index=False)
    print(f"✅ Saved {len(df)} samples to {out_path}")
    print(df.describe().T[["mean", "std", "min", "max"]])
