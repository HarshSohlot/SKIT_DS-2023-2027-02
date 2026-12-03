
"""
CareKart AI/ML Module - Risk Analysis
Purpose:
    Analyse food donations and calculate advisory risk scores.
    Generate risk classifications and category/storage reports.

Developer: AI/ML Module
Project: CareKart - Food Redistribution System

IMPORTANT:
    Risk scores are heuristic indicators based on the current dataset.
    They are not certified food-safety measurements.
"""

import argparse
import json
import logging
from datetime import datetime
from pathlib import Path

import numpy as np
import pandas as pd


# ---------------------------------------------------------
# PATH CONFIGURATION
# ---------------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent.parent

DEFAULT_INPUT = (
    BASE_DIR / "data" / "processed" / "carekart_food_engineered.csv"
)

OUTPUT_DIR = BASE_DIR / "data" / "processed"
REPORT_DIR = BASE_DIR / "reports"

DEFAULT_OUTPUT = OUTPUT_DIR / "carekart_food_risk_analysis.csv"
DEFAULT_REPORT = REPORT_DIR / "risk_analysis_report.json"
DEFAULT_HIGH_RISK = OUTPUT_DIR / "carekart_high_risk_donations.csv"


# ---------------------------------------------------------
# LOGGING CONFIGURATION
# ---------------------------------------------------------

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s"
)

logger = logging.getLogger("CareKartRiskAnalysis")


# ---------------------------------------------------------
# REQUIRED INPUT COLUMNS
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
    "spoilage_sensitivity",
    "remaining_shelf_life_hours",
    "packaging_protection_score",
]


# ---------------------------------------------------------
# RISK WEIGHTS
# ---------------------------------------------------------

# The weights total 100.
# These are project-defined heuristic weights, not
# scientifically validated food-safety thresholds.

RISK_WEIGHTS = {
    "temperature": 25,
    "remaining_shelf_life": 25,
    "humidity": 15,
    "preparation_time": 15,
    "packaging": 10,
    "food_sensitivity": 10,
}


# ---------------------------------------------------------
# RISK LEVEL THRESHOLDS
# ---------------------------------------------------------

RISK_THRESHOLDS = {
    "MODERATE": 30,
    "HIGH": 55,
    "CRITICAL": 75,
}


# ---------------------------------------------------------
# DATA LOADING
# ---------------------------------------------------------

def load_dataset(file_path):
    """
    Load the engineered dataset from CSV.
    """

    file_path = Path(file_path)

    if not file_path.exists():
        raise FileNotFoundError(
            f"Dataset not found: {file_path}"
        )

    logger.info("Loading engineered dataset: %s", file_path)

    df = pd.read_csv(file_path)

    if df.empty:
        raise ValueError("Input dataset is empty.")

    logger.info(
        "Dataset loaded successfully: %s rows, %s columns",
        df.shape[0],
        df.shape[1]
    )

    return df


# ---------------------------------------------------------
# DATA VALIDATION
# ---------------------------------------------------------

def validate_dataset(df):
    """
    Validate the columns and numeric values required
    for risk analysis.
    """

    missing_columns = [
        column
        for column in REQUIRED_COLUMNS
        if column not in df.columns
    ]

    if missing_columns:
        raise ValueError(
            f"Missing required columns: {missing_columns}"
        )

    numeric_columns = [
        "temperature_c",
        "humidity_percent",
        "hours_since_cooking",
        "spoilage_sensitivity",
        "remaining_shelf_life_hours",
        "packaging_protection_score",
    ]

    df = df.copy()

    for column in numeric_columns:
        df[column] = pd.to_numeric(
            df[column],
            errors="coerce"
        )

    invalid_counts = df[numeric_columns].isna().sum()

    invalid_counts = invalid_counts[
        invalid_counts > 0
    ]

    if not invalid_counts.empty:
        raise ValueError(
            "Invalid or missing numeric values detected:\n"
            + invalid_counts.to_string()
        )

    if df["donation_id"].isna().any():
        raise ValueError("Donation IDs cannot be missing.")

    if df["donation_id"].duplicated().any():
        raise ValueError("Duplicate donation IDs detected.")

    if not df["humidity_percent"].between(0, 100).all():
        raise ValueError("Humidity must be between 0 and 100.")

    if not df["packaging_protection_score"].between(0.6, 1.3).all():
        raise ValueError(
            "Packaging protection score must be between 0.6 and 1.3."
        )

    if not df["spoilage_sensitivity"].between(0, 2).all():
        raise ValueError(
            "Spoilage sensitivity must be between 0 and 2."
        )

    if (df["hours_since_cooking"] < 0).any():
        raise ValueError(
            "Hours since cooking cannot be negative."
        )

    if (df["remaining_shelf_life_hours"] < 0).any():
        raise ValueError(
            "Remaining shelf life cannot be negative."
        )

    logger.info("Dataset validation successful.")

    return df


# ---------------------------------------------------------
# TEMPERATURE RISK
# ---------------------------------------------------------

def calculate_temperature_risk(df):
    """
    Calculate temperature risk using storage-specific
    heuristic rules.

    Refrigerated:
        <= 7 C       Low
        7-10 C       Moderate
        10-20 C      High
        > 20 C       Very high

    Insulated hot:
        >= 55 C      Low
        50-55 C      Moderate
        40-50 C      High
        < 40 C       Very high

    Ambient:
        <= 25 C      Low
        25-35 C      Moderate
        35-45 C      High
        > 45 C       Very high
    """

    storage = (
        df["storage_condition"]
        .astype(str)
        .str.lower()
    )

    temperature = df["temperature_c"]

    refrigerated = storage.str.contains(
        "refrigerated",
        regex=False
    )

    insulated = storage.str.contains(
        "insulated",
        regex=False
    )

    ambient = (
        ~refrigerated
        & ~insulated
    )

    risk = np.select(
        [
            refrigerated & (temperature <= 7),
            refrigerated & (temperature <= 10),
            refrigerated & (temperature <= 20),

            insulated & (temperature >= 55),
            insulated & (temperature >= 50),
            insulated & (temperature >= 40),

            ambient & (temperature <= 25),
            ambient & (temperature <= 35),
            ambient & (temperature <= 45),
        ],
        [
            0, 40, 75,
            0, 40, 75,
            10, 40, 75,
        ],
        default=100
    )

    return pd.Series(
        risk,
        index=df.index,
        dtype=float
    ).clip(0, 100)


# ---------------------------------------------------------
# HUMIDITY RISK
# ---------------------------------------------------------

def calculate_humidity_risk(df):
    """
    Calculate humidity-related risk.

    Higher humidity receives a higher heuristic score.
    """

    humidity = df["humidity_percent"]

    risk = np.select(
        [
            humidity <= 60,
            humidity <= 70,
            humidity <= 80,
        ],
        [
            10,
            35,
            70,
        ],
        default=100
    )

    return pd.Series(
        risk,
        index=df.index,
        dtype=float
    )


# ---------------------------------------------------------
# PREPARATION TIME RISK
# ---------------------------------------------------------

def calculate_preparation_time_risk(df):
    """
    Calculate risk based on elapsed time since cooking.
    """

    hours = df["hours_since_cooking"]

    risk = np.select(
        [
            hours <= 2,
            hours <= 4,
            hours <= 6,
            hours <= 8,
        ],
        [
            10,
            30,
            60,
            80,
        ],
        default=100
    )

    return pd.Series(
        risk,
        index=df.index,
        dtype=float
    )


# ---------------------------------------------------------
# REMAINING SHELF-LIFE RISK
# ---------------------------------------------------------

def calculate_shelf_life_risk(df):
    """
    Calculate risk based on predicted remaining
    shelf life from the dataset.

    Zero remaining hours receives the highest risk.
    """

    remaining = df["remaining_shelf_life_hours"]

    risk = np.select(
        [
            remaining <= 0,
            remaining <= 1,
            remaining <= 3,
            remaining <= 6,
        ],
        [
            100,
            90,
            65,
            35,
        ],
        default=10
    )

    return pd.Series(
        risk,
        index=df.index,
        dtype=float
    )


# ---------------------------------------------------------
# PACKAGING RISK
# ---------------------------------------------------------

def calculate_packaging_risk(df):
    """
    Calculate packaging risk using the protection multiplier.

    Dataset scale:
        0.60 = Lowest packaging protection
        0.85 = Moderate protection
        1.05 = Good protection
        1.30 = Highest packaging protection

    Higher protection means lower packaging risk.
    """

    protection = df["packaging_protection_score"]

    minimum_protection = 0.6
    maximum_protection = 1.3

    risk = (
        (maximum_protection - protection)
        / (maximum_protection - minimum_protection)
    ) * 100

    return risk.clip(0, 100).round(2)


# ---------------------------------------------------------
# FOOD SENSITIVITY RISK
# ---------------------------------------------------------

def calculate_food_sensitivity_risk(df):
    """
    Convert spoilage sensitivity into a 0-100
    heuristic risk score.

    Current dataset scale: 0 to 2.
    """

    sensitivity = df["spoilage_sensitivity"]

    return (
        sensitivity.clip(0, 2) / 2 * 100
    ).clip(0, 100)


# ---------------------------------------------------------
# INDIVIDUAL RISK COMPONENTS
# ---------------------------------------------------------

def calculate_risk_components(df):
    """
    Calculate all individual risk components.
    """

    logger.info("Calculating individual risk components.")

    result = df.copy()

    result["temperature_risk"] = (
        calculate_temperature_risk(result)
    )

    result["humidity_risk"] = (
        calculate_humidity_risk(result)
    )

    result["preparation_time_risk"] = (
        calculate_preparation_time_risk(result)
    )

    result["shelf_life_risk"] = (
        calculate_shelf_life_risk(result)
    )

    result["packaging_risk"] = (
        calculate_packaging_risk(result)
    )

    result["food_sensitivity_risk"] = (
        calculate_food_sensitivity_risk(result)
    )

    return result


# ---------------------------------------------------------
# FINAL RISK SCORE
# ---------------------------------------------------------

def calculate_final_risk_score(df):
    """
    Calculate the weighted overall risk score.

    Formula:

        Risk Score =
            Temperature Risk       * 0.25
          + Shelf Life Risk        * 0.25
          + Humidity Risk          * 0.15
          + Preparation Time Risk * 0.15
          + Packaging Risk        * 0.10
          + Food Sensitivity Risk * 0.10

    Final score is between 0 and 100.
    """

    logger.info("Calculating weighted risk scores.")

    result = df.copy()

    result["risk_score"] = (
        result["temperature_risk"]
        * RISK_WEIGHTS["temperature"] / 100

        + result["shelf_life_risk"]
        * RISK_WEIGHTS["remaining_shelf_life"] / 100

        + result["humidity_risk"]
        * RISK_WEIGHTS["humidity"] / 100

        + result["preparation_time_risk"]
        * RISK_WEIGHTS["preparation_time"] / 100

        + result["packaging_risk"]
        * RISK_WEIGHTS["packaging"] / 100

        + result["food_sensitivity_risk"]
        * RISK_WEIGHTS["food_sensitivity"] / 100
    )

    result["risk_score"] = (
        result["risk_score"]
        .clip(0, 100)
        .round(2)
    )

    return result


# ---------------------------------------------------------
# RISK CLASSIFICATION
# ---------------------------------------------------------

def classify_risk(score):
    """
    Classify donations using their overall risk score.
    """

    if score >= RISK_THRESHOLDS["CRITICAL"]:
        return "CRITICAL"

    if score >= RISK_THRESHOLDS["HIGH"]:
        return "HIGH"

    if score >= RISK_THRESHOLDS["MODERATE"]:
        return "MODERATE"

    return "LOW"


def assign_risk_levels(df):
    """
    Add risk level and urgency columns.
    """

    result = df.copy()

    result["risk_level"] = (
        result["risk_score"].apply(classify_risk)
    )

    urgency_mapping = {
        "LOW": "NORMAL",
        "MODERATE": "MONITOR",
        "HIGH": "URGENT_REVIEW",
        "CRITICAL": "IMMEDIATE_REVIEW",
    }

    result["risk_urgency"] = (
        result["risk_level"].map(urgency_mapping)
    )

    return result


# ---------------------------------------------------------
# RISK REASONS
# ---------------------------------------------------------

def generate_risk_reasons(row):
    """
    Generate readable explanations for each donation.
    """

    reasons = []

    if row["temperature_risk"] >= 75:
        reasons.append("Temperature condition needs review")

    if row["shelf_life_risk"] >= 65:
        reasons.append("Very low remaining shelf life")

    if row["humidity_risk"] >= 70:
        reasons.append("High humidity exposure")

    if row["preparation_time_risk"] >= 60:
        reasons.append("Long time since preparation")

    if row["packaging_risk"] >= 60:
        reasons.append("Low packaging protection")

    if row["food_sensitivity_risk"] >= 70:
        reasons.append("High spoilage sensitivity")

    if not reasons:
        reasons.append("No major heuristic risk indicator detected")

    return "; ".join(reasons)


def add_risk_reasons(df):
    """
    Add a human-readable explanation for every risk score.
    """

    result = df.copy()

    result["risk_reasons"] = result.apply(
        generate_risk_reasons,
        axis=1
    )

    return result


# ---------------------------------------------------------
# CATEGORY-WISE ANALYSIS
# ---------------------------------------------------------

def analyse_by_category(df):
    """
    Calculate risk statistics for each food category.
    """

    summary = (
        df.groupby("category")
        .agg(
            donation_count=("donation_id", "count"),
            average_risk_score=("risk_score", "mean"),
            maximum_risk_score=("risk_score", "max"),
            average_remaining_hours=(
                "remaining_shelf_life_hours",
                "mean"
            ),
        )
        .reset_index()
    )

    summary["average_risk_score"] = (
        summary["average_risk_score"].round(2)
    )

    summary["maximum_risk_score"] = (
        summary["maximum_risk_score"].round(2)
    )

    summary["average_remaining_hours"] = (
        summary["average_remaining_hours"].round(2)
    )

    return summary.sort_values(
        "average_risk_score",
        ascending=False
    )


# ---------------------------------------------------------
# STORAGE-WISE ANALYSIS
# ---------------------------------------------------------

def analyse_by_storage(df):
    """
    Analyse risk across different storage conditions.
    """

    summary = (
        df.groupby("storage_condition")
        .agg(
            donation_count=("donation_id", "count"),
            average_risk_score=("risk_score", "mean"),
            maximum_risk_score=("risk_score", "max"),
            average_temperature=("temperature_c", "mean"),
        )
        .reset_index()
    )

    numeric_columns = [
        "average_risk_score",
        "maximum_risk_score",
        "average_temperature",
    ]

    summary[numeric_columns] = (
        summary[numeric_columns].round(2)
    )

    return summary.sort_values(
        "average_risk_score",
        ascending=False
    )


# ---------------------------------------------------------
# RISK DISTRIBUTION
# ---------------------------------------------------------

def analyse_risk_distribution(df):
    """
    Count donations belonging to each risk category.
    """

    order = [
        "LOW",
        "MODERATE",
        "HIGH",
        "CRITICAL",
    ]

    counts = (
        df["risk_level"]
        .value_counts()
        .reindex(order, fill_value=0)
    )

    total = len(df)

    distribution = {}

    for level, count in counts.items():
        distribution[level] = {
            "count": int(count),
            "percentage": round(
                (count / total) * 100,
                2
            ) if total else 0,
        }

    return distribution


# ---------------------------------------------------------
# HIGH-RISK DONATIONS
# ---------------------------------------------------------

def extract_high_risk_donations(df):
    """
    Extract donations that require priority review.

    Includes HIGH and CRITICAL risk levels.
    """

    high_risk = df[
        df["risk_level"].isin(
            ["HIGH", "CRITICAL"]
        )
    ].copy()

    high_risk = high_risk.sort_values(
        "risk_score",
        ascending=False
    )

    return high_risk


# ---------------------------------------------------------
# COMPLETE ANALYSIS
# ---------------------------------------------------------

def run_risk_analysis(df):
    """
    Execute the complete risk-analysis pipeline.
    """

    logger.info("Starting CareKart risk analysis.")

    result = validate_dataset(df)

    result = calculate_risk_components(result)

    result = calculate_final_risk_score(result)

    result = assign_risk_levels(result)

    result = add_risk_reasons(result)

    category_summary = analyse_by_category(result)

    storage_summary = analyse_by_storage(result)

    risk_distribution = analyse_risk_distribution(result)

    high_risk = extract_high_risk_donations(result)

    logger.info("Risk analysis completed.")

    return {
        "donations": result,
        "category_summary": category_summary,
        "storage_summary": storage_summary,
        "risk_distribution": risk_distribution,
        "high_risk_donations": high_risk,
    }


# ---------------------------------------------------------
# REPORT GENERATION
# ---------------------------------------------------------

def generate_report(analysis):
    """
    Generate a JSON report containing overall
    and grouped risk statistics.
    """

    df = analysis["donations"]

    report = {
        "project": "CareKart",
        "module": "Food Donation Risk Analysis",
        "generated_at": datetime.now().isoformat(
            timespec="seconds"
        ),
        "analysis_type": "Heuristic risk assessment",
        "warning": (
            "Risk scores are advisory indicators based on "
            "project-defined assumptions. They do not "
            "establish that food is safe or unsafe."
        ),
        "dataset": {
            "total_donations": int(len(df)),
            "average_risk_score": round(
                float(df["risk_score"].mean()), 2
            ),
            "maximum_risk_score": round(
                float(df["risk_score"].max()), 2
            ),
            "minimum_risk_score": round(
                float(df["risk_score"].min()), 2
            ),
        },
        "risk_weights": RISK_WEIGHTS,
        "risk_thresholds": RISK_THRESHOLDS,
        "risk_distribution": analysis["risk_distribution"],
        "category_analysis": (
            analysis["category_summary"].to_dict(
                orient="records"
            )
        ),
        "storage_analysis": (
            analysis["storage_summary"].to_dict(
                orient="records"
            )
        ),
        "high_risk_donations": int(
            len(analysis["high_risk_donations"])
        ),
    }

    return report


# ---------------------------------------------------------
# SAVE OUTPUTS
# ---------------------------------------------------------

def save_outputs(analysis, output_path, report_path):
    """
    Save the complete analysis, high-risk donations
    and JSON report.
    """

    output_path = Path(output_path)
    report_path = Path(report_path)

    output_path.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    report_path.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    DEFAULT_HIGH_RISK.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    analysis["donations"].to_csv(
        output_path,
        index=False
    )

    analysis["high_risk_donations"].to_csv(
        DEFAULT_HIGH_RISK,
        index=False
    )

    report = generate_report(analysis)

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

    logger.info("Risk analysis CSV saved: %s", output_path)

    logger.info(
        "High-risk donations saved: %s",
        DEFAULT_HIGH_RISK
    )

    logger.info("JSON report saved: %s", report_path)


# ---------------------------------------------------------
# CONSOLE SUMMARY
# ---------------------------------------------------------

def print_summary(analysis):
    """
    Display important analysis results in the terminal.
    """

    df = analysis["donations"]

    print("\n" + "=" * 60)
    print("          CAREKART FOOD RISK ANALYSIS")
    print("=" * 60)

    print(f"\nTotal Donations Analysed: {len(df)}")

    print(
        "\nAverage Risk Score:",
        round(df["risk_score"].mean(), 2)
    )

    print("\nRisk Distribution:")

    for level, details in (
        analysis["risk_distribution"].items()
    ):
        print(
            f"  {level:<10} "
            f"{details['count']:>5} donations "
            f"({details['percentage']}%)"
        )

    print("\nHighest Risk Food Categories:")

    print(
        analysis["category_summary"]
        .head(5)
        .to_string(index=False)
    )

    print("\nStorage Condition Analysis:")

    print(
        analysis["storage_summary"]
        .to_string(index=False)
    )

    print("\nHigh/Critical Risk Donations:")

    print(
        len(analysis["high_risk_donations"])
    )

    print("\n" + "=" * 60)
    print("Risk analysis completed successfully.")
    print("=" * 60)


# ---------------------------------------------------------
# MAIN EXECUTION
# ---------------------------------------------------------

def main():
    parser = argparse.ArgumentParser(
        description="CareKart Food Donation Risk Analysis"
    )

    parser.add_argument(
        "--input",
        default=str(DEFAULT_INPUT),
        help="Path to the engineered dataset CSV"
    )

    parser.add_argument(
        "--output",
        default=str(DEFAULT_OUTPUT),
        help="Path for the risk analysis CSV"
    )

    parser.add_argument(
        "--report",
        default=str(DEFAULT_REPORT),
        help="Path for the JSON report"
    )

    args = parser.parse_args()

    try:
        df = load_dataset(args.input)

        analysis = run_risk_analysis(df)

        save_outputs(
            analysis,
            args.output,
            args.report
        )

        print_summary(analysis)

    except Exception as error:
        logger.exception(
            "Risk analysis failed: %s",
            error
        )

        raise SystemExit(1)


if __name__ == "__main__":
    main()
