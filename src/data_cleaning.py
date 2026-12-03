
"""
CareKart AI/ML Module - Advanced Data Cleaning & Validation
Developer: Harshit Goyal (AI & ML Dev, Team DS-02, SKIT Jaipur)
Project: CareKart - Food Redistribution System (SDG 2: Zero Hunger)

Features:
1. Dataset schema validation
2. Missing-value analysis
3. Duplicate detection
4. Numeric and categorical validation
5. Invalid record removal
6. IQR-based outlier detection
7. Data-quality report generation
8. Clean dataset export

Note:
IQR outliers are flagged, not automatically deleted.
Synthetic data assumptions are not validated food-safety limits.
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
    "raw",
    "carekart_food_shelf_life_raw.csv"
)

DEFAULT_OUTPUT = os.path.join(
    BASE_DIR,
    "data",
    "processed",
    "carekart_food_quality_checked.csv"
)

DEFAULT_REPORT = os.path.join(
    BASE_DIR,
    "reports",
    "data_quality_report.json"
)


# ---------------------------------------------------------
# 2. DATASET SCHEMA
# ---------------------------------------------------------

REQUIRED_COLUMNS = [
    "donation_id",
    "food_name",
    "category",
    "storage_condition",
    "packaging_type",
    "temperature_c",
    "humidity_percent",
    "hours_since_cooking",
    "moisture_level",
    "spoilage_sensitivity",
    "remaining_shelf_life_hours",
    "safety_score",
    "safe_for_donation"
]

NUMERIC_RANGES = {
    "temperature_c": (0, 70),
    "humidity_percent": (0, 100),
    "hours_since_cooking": (0, 24),
    "moisture_level": (1, 3),
    "spoilage_sensitivity": (0, 2),
    "remaining_shelf_life_hours": (0, 24),
    "safety_score": (0, 100),
    "safe_for_donation": (0, 1)
}

CATEGORICAL_VALUES = {
    "category": [
        "Cooked Curry / Gravy",
        "Cooked Rice / Biryani",
        "Dal & Lentils",
        "Indian Breads (Roti/Naan)",
        "Fried Items (Samosa/Puri)",
        "Dairy & Desserts",
        "Raw Vegetables & Salad",
        "Bakery / Packaged Breads"
    ],
    "storage_condition": [
        "Ambient Room Temp",
        "Refrigerated (4-7C)",
        "Insulated Hot Pot (>55C)"
    ],
    "packaging_type": [
        "Open Container",
        "Covered Degchi / Pot",
        "Aluminium Foil Wrap",
        "Airtight Food Box"
    ]
}

NUMERIC_COLUMNS = list(NUMERIC_RANGES.keys())


# ---------------------------------------------------------
# 3. SCHEMA VALIDATION
# ---------------------------------------------------------

def validate_schema(df):
    """
    Verify that all required dataset columns exist.

    Raises:
        ValueError: If required columns are missing.
    """

    missing_columns = [
        column
        for column in REQUIRED_COLUMNS
        if column not in df.columns
    ]

    if missing_columns:
        raise ValueError(
            "Dataset schema validation failed. "
            f"Missing columns: {missing_columns}"
        )

    return {
        "valid": True,
        "total_columns": len(df.columns),
        "required_columns": len(REQUIRED_COLUMNS),
        "extra_columns": [
            column
            for column in df.columns
            if column not in REQUIRED_COLUMNS
        ]
    }


# ---------------------------------------------------------
# 4. MISSING VALUE ANALYSIS
# ---------------------------------------------------------

def analyze_missing_values(df):
    """Calculate missing values and their percentages."""

    missing_counts = df.isnull().sum()

    report = {}

    for column, count in missing_counts.items():
        report[column] = {
            "missing_count": int(count),
            "missing_percentage": round(
                float(count / max(len(df), 1) * 100),
                2
            )
        }

    return report


# ---------------------------------------------------------
# 5. DUPLICATE DETECTION
# ---------------------------------------------------------

def analyze_duplicates(df):
    """Detect duplicate IDs and fully duplicated records."""

    duplicate_ids = int(
        df["donation_id"].duplicated().sum()
    )

    duplicate_rows = int(
        df.duplicated().sum()
    )

    return {
        "duplicate_ids": duplicate_ids,
        "duplicate_rows": duplicate_rows
    }


# ---------------------------------------------------------
# 6. NUMERIC DATA VALIDATION
# ---------------------------------------------------------

def validate_numeric_data(df):
    """
    Convert numeric fields and flag invalid ranges.

    Invalid values become NaN. They are not silently clipped.
    """

    invalid_counts = {}

    for column in NUMERIC_COLUMNS:
        df[column] = pd.to_numeric(
            df[column],
            errors="coerce"
        )

        minimum, maximum = NUMERIC_RANGES[column]

        finite_mask = np.isfinite(df[column])

        valid_range_mask = (
            df[column].between(minimum, maximum)
        )

        invalid_mask = ~(
            finite_mask & valid_range_mask
        )

        invalid_counts[column] = int(
            invalid_mask.sum()
        )

        df.loc[invalid_mask, column] = np.nan

    return df, invalid_counts


# ---------------------------------------------------------
# 7. CATEGORICAL DATA VALIDATION
# ---------------------------------------------------------

def validate_categorical_data(df):
    """Identify and invalidate unsupported category values."""

    invalid_counts = {}

    for column, allowed_values in CATEGORICAL_VALUES.items():

        normalized = (
            df[column]
            .astype("string")
            .str.strip()
        )

        valid_mask = normalized.isin(allowed_values)

        invalid_counts[column] = int(
            (~valid_mask).sum()
        )

        df[column] = normalized.where(
            valid_mask,
            pd.NA
        )

    return df, invalid_counts


# ---------------------------------------------------------
# 8. IQR OUTLIER DETECTION
# ---------------------------------------------------------

def detect_iqr_outliers(df, factor=1.5):
    """
    Detect statistical outliers using the IQR method.

    Outliers are reported but not removed automatically.
    Extreme values can be legitimate observations.
    """

    results = {}

    for column in NUMERIC_COLUMNS:

        series = df[column].dropna()

        if len(series) < 4:
            results[column] = {
                "outlier_count": 0,
                "lower_bound": None,
                "upper_bound": None
            }
            continue

        q1 = float(series.quantile(0.25))
        q3 = float(series.quantile(0.75))

        iqr = q3 - q1

        lower_bound = q1 - factor * iqr
        upper_bound = q3 + factor * iqr

        outlier_mask = (
            (df[column] < lower_bound)
            | (df[column] > upper_bound)
        )

        results[column] = {
            "outlier_count": int(outlier_mask.sum()),
            "lower_bound": round(lower_bound, 3),
            "upper_bound": round(upper_bound, 3)
        }

    return results


# ---------------------------------------------------------
# 9. MAIN CLEANING PIPELINE
# ---------------------------------------------------------

def clean_dataset(raw_df, iqr_factor=1.5):
    """
    Execute the complete data-quality pipeline.

    Returns:
        cleaned_df
        quality_report
    """

    if raw_df.empty:
        raise ValueError("Input dataset is empty.")

    df = raw_df.copy()

    original_count = len(df)

    print("\n[1/7] Validating dataset schema...")

    schema_report = validate_schema(df)

    print("[2/7] Analyzing missing values...")

    missing_report = analyze_missing_values(df)

    print("[3/7] Detecting duplicate records...")

    duplicate_report = analyze_duplicates(df)

    print("[4/7] Validating numeric fields...")

    df, numeric_report = validate_numeric_data(df)

    print("[5/7] Validating categorical fields...")

    df, categorical_report = (
        validate_categorical_data(df)
    )

    print("[6/7] Detecting statistical outliers...")

    outlier_report = detect_iqr_outliers(
        df,
        factor=iqr_factor
    )

    print("[7/7] Removing invalid records...")

    # Every required field is essential for this dataset.
    # Missing or invalid essential fields cause row removal.
    df = df.dropna(subset=REQUIRED_COLUMNS)

    # Remove duplicate donation IDs, retaining first occurrence.
    df = df.drop_duplicates(
        subset=["donation_id"],
        keep="first"
    )

    # Remove duplicate complete records.
    df = df.drop_duplicates(keep="first")

    df = df.reset_index(drop=True)

    removed_count = original_count - len(df)

    quality_report = {
        "project": "CareKart AI/ML",
        "report_generated_at": datetime.now(
            timezone.utc
        ).isoformat(),
        "dataset_type": "Synthetic food shelf-life dataset",
        "schema_validation": schema_report,
        "record_statistics": {
            "original_records": int(original_count),
            "cleaned_records": int(len(df)),
            "removed_records": int(removed_count),
            "retention_percentage": round(
                len(df) / max(original_count, 1) * 100,
                2
            )
        },
        "missing_values": missing_report,
        "duplicates": duplicate_report,
        "invalid_numeric_values": numeric_report,
        "invalid_categorical_values": categorical_report,
        "iqr_outliers": outlier_report,
        "cleaning_notes": [
            "Invalid numeric values were converted to missing values.",
            "Invalid categorical values were marked as missing.",
            "Rows missing required fields were removed.",
            "Duplicate donation IDs were removed.",
            "IQR outliers were flagged, not automatically deleted.",
            "Synthetic shelf-life assumptions are not validated safety limits."
        ]
    }

    return df, quality_report


# ---------------------------------------------------------
# 10. SAVE OUTPUTS
# ---------------------------------------------------------

def save_quality_outputs(
    cleaned_df,
    quality_report,
    output_path,
    report_path
):
    """Save cleaned data and JSON quality report."""

    os.makedirs(
        os.path.dirname(output_path),
        exist_ok=True
    )

    os.makedirs(
        os.path.dirname(report_path),
        exist_ok=True
    )

    cleaned_df.to_csv(
        output_path,
        index=False
    )

    with open(
        report_path,
        "w",
        encoding="utf-8"
    ) as file:

        json.dump(
            quality_report,
            file,
            indent=4,
            ensure_ascii=False
        )

    print("\n========== DATA CLEANING SUMMARY ==========")

    stats = quality_report["record_statistics"]

    print(f"Original records : {stats['original_records']}")
    print(f"Cleaned records  : {stats['cleaned_records']}")
    print(f"Removed records  : {stats['removed_records']}")
    print(f"Retention        : {stats['retention_percentage']}%")

    print("\nSaved files:")
    print(f"Clean dataset : {output_path}")
    print(f"Quality report: {report_path}")

    print("============================================")


# ---------------------------------------------------------
# 11. COMMAND LINE EXECUTION
# ---------------------------------------------------------

def main():

    parser = argparse.ArgumentParser(
        description="CareKart Advanced Data Cleaning"
    )

    parser.add_argument(
        "--input",
        default=DEFAULT_INPUT,
        help="Path to raw CSV dataset"
    )

    parser.add_argument(
        "--output",
        default=DEFAULT_OUTPUT,
        help="Path to save cleaned CSV"
    )

    parser.add_argument(
        "--report",
        default=DEFAULT_REPORT,
        help="Path to save JSON quality report"
    )

    parser.add_argument(
        "--iqr-factor",
        type=float,
        default=1.5,
        help="IQR multiplier for outlier detection"
    )

    args = parser.parse_args()

    if args.iqr_factor <= 0:
        parser.error("--iqr-factor must be greater than zero")

    print("\nCareKart Advanced Data Cleaning Started")

    if not os.path.exists(args.input):
        raise FileNotFoundError(
            f"Input dataset not found: {args.input}"
        )

    raw_df = pd.read_csv(args.input)

    print(f"Loaded {len(raw_df):,} records.")

    cleaned_df, quality_report = clean_dataset(
        raw_df,
        iqr_factor=args.iqr_factor
    )

    save_quality_outputs(
        cleaned_df,
        quality_report,
        args.output,
        args.report
    )


if __name__ == "__main__":
    main()
