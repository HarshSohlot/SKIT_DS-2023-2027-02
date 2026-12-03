
"""
CareKart AI/ML Module - Feature Engineering
Developer: Harshit Goyal (AI & ML Dev, Team DS-02, SKIT Jaipur)
Project: CareKart - Food Redistribution System (SDG 2: Zero Hunger)

Features:
1. Temperature deviation
2. Humidity risk indicator
3. Storage classification
4. Packaging protection score
5. Food category sensitivity
6. Preparation-time bands
7. Environmental risk score
8. Feature engineering report

Note:
These are experimental model features based on synthetic data.
They are not validated food-safety measurements.
"""

import os
import json
import argparse
from datetime import datetime, timezone

import numpy as np
import pandas as pd


# ---------------------------------------------------------
# 1. PROJECT CONFIGURATION
# ---------------------------------------------------------

BASE_DIR = os.path.dirname(
    os.path.dirname(os.path.abspath(__file__))
)

DEFAULT_INPUT = os.path.join(
    BASE_DIR,
    "data",
    "processed",
    "carekart_food_quality_checked.csv"
)

DEFAULT_OUTPUT = os.path.join(
    BASE_DIR,
    "data",
    "processed",
    "carekart_food_engineered.csv"
)

DEFAULT_REPORT = os.path.join(
    BASE_DIR,
    "reports",
    "feature_engineering_report.json"
)


# ---------------------------------------------------------
# 2. FEATURE CONFIGURATION
# ---------------------------------------------------------

CATEGORY_SENSITIVITY = {
    "Cooked Curry / Gravy": 1.4,
    "Cooked Rice / Biryani": 1.2,
    "Dal & Lentils": 1.3,
    "Indian Breads (Roti/Naan)": 0.8,
    "Fried Items (Samosa/Puri)": 0.7,
    "Dairy & Desserts": 1.6,
    "Raw Vegetables & Salad": 1.1,
    "Bakery / Packaged Breads": 0.5
}

PACKAGING_PROTECTION = {
    "Open Container": 0.60,
    "Covered Degchi / Pot": 0.85,
    "Aluminium Foil Wrap": 1.05,
    "Airtight Food Box": 1.30
}

STORAGE_CODES = {
    "Ambient Room Temp": 0,
    "Refrigerated (4-7C)": 1,
    "Insulated Hot Pot (>55C)": 2
}


# ---------------------------------------------------------
# 3. INPUT VALIDATION
# ---------------------------------------------------------

REQUIRED_COLUMNS = [
    "category",
    "storage_condition",
    "packaging_type",
    "temperature_c",
    "humidity_percent",
    "hours_since_cooking",
    "moisture_level"
]


def validate_input(df):
    """Validate required columns and numeric fields."""

    if df.empty:
        raise ValueError("Input dataset is empty.")

    missing = [
        col for col in REQUIRED_COLUMNS
        if col not in df.columns
    ]

    if missing:
        raise ValueError(
            f"Missing required columns: {missing}"
        )

    numeric_columns = [
        "temperature_c",
        "humidity_percent",
        "hours_since_cooking",
        "moisture_level"
    ]

    for col in numeric_columns:
        df[col] = pd.to_numeric(
            df[col],
            errors="coerce"
        )

    if df[numeric_columns].isnull().any().any():
        raise ValueError(
            "Input contains missing or invalid numeric features."
        )

    if not np.isfinite(
        df[numeric_columns].to_numpy(dtype=float)
    ).all():
        raise ValueError(
            "Input contains non-finite numeric values."
        )

    if not df["humidity_percent"].between(0, 100).all():
        raise ValueError("Humidity must be between 0 and 100.")

    if (df["hours_since_cooking"] < 0).any():
        raise ValueError("Cooking time cannot be negative.")

    return df


# ---------------------------------------------------------
# 4. TEMPERATURE FEATURES
# ---------------------------------------------------------

def add_temperature_features(df):
    """Generate temperature deviation and temperature bands."""

    df["temperature_deviation"] = (
        df["temperature_c"] - 25.0
    )

    df["temperature_absolute_deviation"] = (
        df["temperature_deviation"].abs()
    )

    df["temperature_band"] = pd.cut(
        df["temperature_c"],
        bins=[-np.inf, 7, 20, 40, 55, np.inf],
        labels=[
            "Cold",
            "Cool",
            "Ambient",
            "Warm",
            "Hot"
        ],
        right=True
    ).astype(str)

    return df


# ---------------------------------------------------------
# 5. HUMIDITY FEATURES
# ---------------------------------------------------------

def add_humidity_features(df):
    """Create humidity bands and nonlinear humidity indicators."""

    df["humidity_ratio"] = (
        df["humidity_percent"] / 100.0
    )

    df["humidity_deviation"] = (
        df["humidity_percent"] - 50.0
    )

    df["humidity_band"] = pd.cut(
        df["humidity_percent"],
        bins=[-np.inf, 40, 60, 75, np.inf],
        labels=[
            "Low",
            "Moderate",
            "High",
            "Very High"
        ]
    ).astype(str)

    return df


# ---------------------------------------------------------
# 6. STORAGE FEATURES
# ---------------------------------------------------------

def add_storage_features(df):
    """Convert storage information into numerical features."""

    df["storage_code"] = (
        df["storage_condition"]
        .map(STORAGE_CODES)
    )

    if df["storage_code"].isnull().any():
        raise ValueError(
            "Unknown storage condition encountered."
        )

    df["is_refrigerated"] = (
        df["storage_condition"]
        == "Refrigerated (4-7C)"
    ).astype(int)

    df["is_insulated_hot"] = (
        df["storage_condition"]
        == "Insulated Hot Pot (>55C)"
    ).astype(int)

    df["is_ambient"] = (
        df["storage_condition"]
        == "Ambient Room Temp"
    ).astype(int)

    return df


# ---------------------------------------------------------
# 7. PACKAGING FEATURES
# ---------------------------------------------------------

def add_packaging_features(df):
    """Generate packaging protection indicators."""

    df["packaging_protection_score"] = (
        df["packaging_type"]
        .map(PACKAGING_PROTECTION)
    )

    if df["packaging_protection_score"].isnull().any():
        raise ValueError(
            "Unknown packaging type encountered."
        )

    df["is_open_packaging"] = (
        df["packaging_type"]
        == "Open Container"
    ).astype(int)

    df["is_airtight_packaging"] = (
        df["packaging_type"]
        == "Airtight Food Box"
    ).astype(int)

    return df


# ---------------------------------------------------------
# 8. FOOD CATEGORY FEATURES
# ---------------------------------------------------------

def add_category_features(df):
    """Generate food sensitivity and moisture interactions."""

    df["category_sensitivity"] = (
        df["category"]
        .map(CATEGORY_SENSITIVITY)
    )

    if df["category_sensitivity"].isnull().any():
        raise ValueError(
            "Unknown food category encountered."
        )

    df["moisture_sensitivity_interaction"] = (
        df["moisture_level"]
        * df["category_sensitivity"]
    )

    return df


# ---------------------------------------------------------
# 9. PREPARATION TIME FEATURES
# ---------------------------------------------------------

def add_preparation_time_features(df):
    """Generate elapsed-time bands and time interactions."""

    df["preparation_time_band"] = pd.cut(
        df["hours_since_cooking"],
        bins=[-np.inf, 2, 4, 8, 12, np.inf],
        labels=[
            "Very Recent",
            "Recent",
            "Moderate",
            "Extended",
            "Long"
        ]
    ).astype(str)

    df["temperature_time_interaction"] = (
        df["temperature_c"]
        * df["hours_since_cooking"]
    )

    df["humidity_time_interaction"] = (
        df["humidity_percent"]
        * df["hours_since_cooking"]
        / 100.0
    )

    return df


# ---------------------------------------------------------
# 10. ENVIRONMENTAL INDICATORS
# ---------------------------------------------------------

def add_environmental_features(df):
    """
    Create experimental environmental indicators.

    These are mathematical features, not validated
    microbiological risk measurements.
    """

    temperature_factor = np.clip(
        (df["temperature_c"] - 20.0) / 20.0,
        0.0,
        2.5
    )

    humidity_factor = (
        df["humidity_percent"] / 100.0
    )

    time_factor = np.clip(
        df["hours_since_cooking"] / 12.0,
        0.0,
        2.0
    )

    df["environmental_exposure_index"] = (
        temperature_factor
        * (1.0 + humidity_factor)
        * time_factor
    )

    df["storage_packaging_interaction"] = (
        df["storage_code"]
        * df["packaging_protection_score"]
    )

    return df


# ---------------------------------------------------------
# 11. FEATURE ENGINEERING PIPELINE
# ---------------------------------------------------------

def engineer_features(input_df):
    """Execute all feature engineering operations."""

    df = validate_input(input_df.copy())

    original_columns = list(df.columns)

    df = add_temperature_features(df)
    df = add_humidity_features(df)
    df = add_storage_features(df)
    df = add_packaging_features(df)
    df = add_category_features(df)
    df = add_preparation_time_features(df)
    df = add_environmental_features(df)

    generated_columns = [
        col for col in df.columns
        if col not in original_columns
    ]

    if df[generated_columns].isnull().any().any():
        raise ValueError(
            "Generated features contain missing values."
        )

    report = {
        "project": "CareKart AI/ML",
        "generated_at": datetime.now(
            timezone.utc
        ).isoformat(),
        "input_records": int(len(input_df)),
        "original_feature_count": len(original_columns),
        "generated_feature_count": len(generated_columns),
        "output_column_count": len(df.columns),
        "generated_features": generated_columns,
        "feature_groups": {
            "temperature": [
                "temperature_deviation",
                "temperature_absolute_deviation",
                "temperature_band"
            ],
            "humidity": [
                "humidity_ratio",
                "humidity_deviation",
                "humidity_band"
            ],
            "storage": [
                "storage_code",
                "is_refrigerated",
                "is_insulated_hot",
                "is_ambient"
            ],
            "packaging": [
                "packaging_protection_score",
                "is_open_packaging",
                "is_airtight_packaging"
            ],
            "food_category": [
                "category_sensitivity",
                "moisture_sensitivity_interaction"
            ],
            "preparation_time": [
                "preparation_time_band",
                "temperature_time_interaction",
                "humidity_time_interaction"
            ],
            "environmental": [
                "environmental_exposure_index",
                "storage_packaging_interaction"
            ]
        },
        "notes": [
            "New features are experimental transformations.",
            "Categorical bands are descriptive features.",
            "Generated features are not validated food-safety limits.",
            "Model performance must be evaluated before using new features for training."
        ]
    }

    return df, report


# ---------------------------------------------------------
# 12. SAVE ENGINEERED DATA AND REPORT
# ---------------------------------------------------------

def save_outputs(df, report, output_path, report_path):

    os.makedirs(
        os.path.dirname(output_path),
        exist_ok=True
    )

    os.makedirs(
        os.path.dirname(report_path),
        exist_ok=True
    )

    df.to_csv(
        output_path,
        index=False
    )

    with open(
        report_path,
        "w",
        encoding="utf-8"
    ) as file:

        json.dump(
            report,
            file,
            indent=4,
            ensure_ascii=False
        )

    print("\n========== FEATURE ENGINEERING SUMMARY ==========")

    print(
        "Original features:",
        report["original_feature_count"]
    )

    print(
        "Generated features:",
        report["generated_feature_count"]
    )

    print(
        "Total columns:",
        report["output_column_count"]
    )

    print(
        "Records processed:",
        report["input_records"]
    )

    print("\nGenerated features:")

    for feature in report["generated_features"]:
        print(" -", feature)

    print("\nSaved dataset:", output_path)
    print("Saved report:", report_path)

    print("=================================================")


# ---------------------------------------------------------
# 13. COMMAND LINE EXECUTION
# ---------------------------------------------------------

def main():

    parser = argparse.ArgumentParser(
        description="CareKart Feature Engineering"
    )

    parser.add_argument(
        "--input",
        default=DEFAULT_INPUT,
        help="Input cleaned CSV"
    )

    parser.add_argument(
        "--output",
        default=DEFAULT_OUTPUT,
        help="Output engineered CSV"
    )

    parser.add_argument(
        "--report",
        default=DEFAULT_REPORT,
        help="Feature report JSON"
    )

    args = parser.parse_args()

    if not os.path.exists(args.input):
        raise FileNotFoundError(
            f"Input file not found: {args.input}"
        )

    print("\nCareKart Feature Engineering Started")

    input_df = pd.read_csv(args.input)

    print(
        f"Loaded {len(input_df):,} records."
    )

    engineered_df, report = engineer_features(
        input_df
    )

    save_outputs(
        engineered_df,
        report,
        args.output,
        args.report
    )


if __name__ == "__main__":
    main()
