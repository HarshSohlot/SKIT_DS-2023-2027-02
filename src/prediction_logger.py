
"""
CareKart AI/ML Module - Prediction Logger

Purpose:
    Record successful and failed ML predictions.
    Maintain a persistent JSONL prediction history.
    Generate prediction summaries for model monitoring.

Storage:
    logs/prediction_history.jsonl

Each line in the JSONL file represents one prediction event.

Important:
    Logging is for traceability and monitoring.
    Logged predictions do not independently verify food safety.
"""

import argparse
import json
import logging
import math
import threading
import uuid

from datetime import datetime, timezone
from pathlib import Path
from collections import Counter


# ---------------------------------------------------------
# PATH CONFIGURATION
# ---------------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent.parent

LOG_DIR = BASE_DIR / "logs"

DEFAULT_LOG_FILE = LOG_DIR / "prediction_history.jsonl"

DEFAULT_MODEL_VERSION = "CareKart-RandomForest-v1.0"


# ---------------------------------------------------------
# LOGGING CONFIGURATION
# ---------------------------------------------------------

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s"
)

logger = logging.getLogger("CareKartPredictionLogger")


# ---------------------------------------------------------
# THREAD LOCK
# ---------------------------------------------------------

# Prevents simultaneous writes from interfering with
# each other inside the same Python process.

_FILE_LOCK = threading.Lock()


# ---------------------------------------------------------
# ALLOWED EVENT TYPES
# ---------------------------------------------------------

EVENT_SUCCESS = "SUCCESS"
EVENT_ERROR = "ERROR"

VALID_EVENT_TYPES = {
    EVENT_SUCCESS,
    EVENT_ERROR,
}


# ---------------------------------------------------------
# UTILITY FUNCTIONS
# ---------------------------------------------------------

def get_timestamp():
    """
    Return the current UTC timestamp in ISO format.
    """

    return datetime.now(timezone.utc).isoformat(
        timespec="seconds"
    )


def generate_prediction_id():
    """
    Generate a unique ID for every prediction event.
    """

    return f"CK-PRED-{uuid.uuid4().hex[:12].upper()}"


def ensure_log_directory():
    """
    Create the log directory if it does not exist.
    """

    LOG_DIR.mkdir(
        parents=True,
        exist_ok=True
    )


def clean_value(value):
    """
    Convert values into JSON-safe Python values.

    Handles:
        NumPy scalar values
        NaN and infinity
        Dictionaries
        Lists
        Basic Python values
    """

    if value is None:
        return None

    if isinstance(value, dict):
        return {
            str(key): clean_value(item)
            for key, item in value.items()
        }

    if isinstance(value, (list, tuple)):
        return [
            clean_value(item)
            for item in value
        ]

    # Convert NumPy scalar types without requiring NumPy.
    if hasattr(value, "item"):
        try:
            value = value.item()
        except (ValueError, TypeError):
            pass

    if isinstance(value, float):
        if not math.isfinite(value):
            return None

    if isinstance(value, (str, int, float, bool)):
        return value

    return str(value)


# ---------------------------------------------------------
# RECORD CREATION
# ---------------------------------------------------------

def create_prediction_record(
    event_type,
    donation_id=None,
    food_name=None,
    input_data=None,
    prediction=None,
    model_version=None,
    error_message=None,
    execution_time_ms=None,
):
    """
    Create a standardized prediction event.

    Parameters:
        event_type:
            SUCCESS or ERROR

        donation_id:
            Optional donation identifier.

        food_name:
            Optional food name.

        input_data:
            Input features supplied to the model.

        prediction:
            Prediction result returned by the model.

        model_version:
            Model version used for prediction.

        error_message:
            Error details for failed predictions.

        execution_time_ms:
            Optional model execution duration.
    """

    if event_type not in VALID_EVENT_TYPES:
        raise ValueError(
            f"Invalid event type: {event_type}"
        )

    if execution_time_ms is not None:
        execution_time_ms = float(execution_time_ms)

        if (
            not math.isfinite(execution_time_ms)
            or execution_time_ms < 0
        ):
            raise ValueError(
                "Execution time must be a finite non-negative number."
            )

    prediction = clean_value(prediction or {})
    input_data = clean_value(input_data or {})

    if not isinstance(prediction, dict):
        raise ValueError("Prediction must be a dictionary.")

    if not isinstance(input_data, dict):
        raise ValueError("Input data must be a dictionary.")

    record = {
        "prediction_id": generate_prediction_id(),
        "timestamp": get_timestamp(),
        "event_type": event_type,
        "donation_id": clean_value(donation_id),
        "food_name": clean_value(food_name),
        "model_version": (
            model_version or DEFAULT_MODEL_VERSION
        ),
        "input_data": input_data,
        "prediction": prediction,
        "execution_time_ms": execution_time_ms,
        "error_message": (
            str(error_message)[:1000]
            if error_message is not None
            else None
        ),
    }

    return record


# ---------------------------------------------------------
# LOW-LEVEL FILE WRITING
# ---------------------------------------------------------

def append_record(record, file_path=None):
    """
    Append one JSON record to the JSONL file.

    Each record is written on a separate line.
    """

    if file_path is None:
        file_path = DEFAULT_LOG_FILE

    file_path = Path(file_path)

    file_path.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    serialized_record = json.dumps(
        record,
        ensure_ascii=False,
        allow_nan=False
    )

    with _FILE_LOCK:
        with open(
            file_path,
            "a",
            encoding="utf-8"
        ) as file:
            file.write(serialized_record + "\n")

    return record


# ---------------------------------------------------------
# SUCCESSFUL PREDICTION LOGGING
# ---------------------------------------------------------

def log_prediction(
    donation_id=None,
    food_name=None,
    input_data=None,
    prediction=None,
    model_version=None,
    execution_time_ms=None,
    file_path=None,
):
    """
    Log a successful prediction.

    Example:

        log_prediction(
            donation_id="CK-ML-10001",
            food_name="Dal Makhani",
            input_data={"temperature_c": 30},
            prediction={
                "predicted_remaining_hours": 2.5,
                "recommendation": "PRIORITY_PICKUP"
            }
        )
    """

    record = create_prediction_record(
        event_type=EVENT_SUCCESS,
        donation_id=donation_id,
        food_name=food_name,
        input_data=input_data,
        prediction=prediction,
        model_version=model_version,
        execution_time_ms=execution_time_ms,
    )

    append_record(
        record,
        file_path=file_path
    )

    logger.info(
        "Prediction logged | ID: %s | Donation: %s",
        record["prediction_id"],
        donation_id
    )

    return record


# ---------------------------------------------------------
# FAILED PREDICTION LOGGING
# ---------------------------------------------------------

def log_prediction_error(
    donation_id=None,
    food_name=None,
    input_data=None,
    error_message=None,
    model_version=None,
    execution_time_ms=None,
    file_path=None,
):
    """
    Log a failed prediction event.

    This function records errors without stopping
    the application.
    """

    record = create_prediction_record(
        event_type=EVENT_ERROR,
        donation_id=donation_id,
        food_name=food_name,
        input_data=input_data,
        prediction={},
        model_version=model_version,
        error_message=error_message,
        execution_time_ms=execution_time_ms,
    )

    append_record(
        record,
        file_path=file_path
    )

    logger.warning(
        "Prediction error logged | ID: %s",
        record["prediction_id"]
    )

    return record


# ---------------------------------------------------------
# READ PREDICTION HISTORY
# ---------------------------------------------------------

def read_prediction_logs(
    file_path=None,
    limit=None,
    event_type=None,
):
    """
    Read prediction history from JSONL.

    Parameters:
        file_path:
            Path to the JSONL file.

        limit:
            Maximum number of most recent records.

        event_type:
            Optional SUCCESS or ERROR filter.
    """

    if file_path is None:
        file_path = DEFAULT_LOG_FILE

    file_path = Path(file_path)

    if not file_path.exists():
        return []

    if limit is not None and limit < 1:
        raise ValueError("Limit must be greater than zero.")

    if (
        event_type is not None
        and event_type not in VALID_EVENT_TYPES
    ):
        raise ValueError("Invalid event type filter.")

    records = []

    with _FILE_LOCK:
        with open(
            file_path,
            "r",
            encoding="utf-8"
        ) as file:

            for line_number, line in enumerate(file, start=1):
                if not line.strip():
                    continue

                try:
                    record = json.loads(line)

                    if not isinstance(record, dict):
                        raise ValueError(
                            "Record must be a JSON object."
                        )

                    records.append(record)

                except (json.JSONDecodeError, ValueError):
                    logger.warning(
                        "Skipping invalid log entry at line %s",
                        line_number
                    )

    if event_type:
        records = [
            record
            for record in records
            if record.get("event_type") == event_type
        ]

    if limit is not None:
        records = records[-limit:]

    return records


# ---------------------------------------------------------
# PREDICTION SUMMARY
# ---------------------------------------------------------

def generate_prediction_summary(records=None):
    """
    Generate statistics from prediction history.
    """

    if records is None:
        records = read_prediction_logs()

    total = len(records)

    successful = sum(
        record.get("event_type") == EVENT_SUCCESS
        for record in records
    )

    failed = sum(
        record.get("event_type") == EVENT_ERROR
        for record in records
    )

    recommendations = Counter()

    model_versions = Counter()

    execution_times = []

    for record in records:
        prediction = record.get("prediction") or {}

        if isinstance(prediction, dict):
            recommendation = prediction.get(
                "recommendation"
            )

            if recommendation:
                recommendations[str(recommendation)] += 1

        model_version = record.get("model_version")

        if model_version:
            model_versions[str(model_version)] += 1

        execution_time = record.get("execution_time_ms")

        if isinstance(execution_time, (int, float)):
            if math.isfinite(execution_time):
                execution_times.append(execution_time)

    average_execution_time = (
        sum(execution_times) / len(execution_times)
        if execution_times
        else None
    )

    return {
        "total_events": total,
        "successful_predictions": successful,
        "failed_predictions": failed,
        "success_rate_percent": round(
            successful / total * 100,
            2
        ) if total else 0,
        "failure_rate_percent": round(
            failed / total * 100,
            2
        ) if total else 0,
        "average_execution_time_ms": (
            round(average_execution_time, 2)
            if average_execution_time is not None
            else None
        ),
        "recommendation_distribution": dict(
            recommendations
        ),
        "model_version_distribution": dict(
            model_versions
        ),
    }


# ---------------------------------------------------------
# EXPORT SUMMARY REPORT
# ---------------------------------------------------------

def export_prediction_summary(
    output_path=None,
    records=None,
):
    """
    Export prediction statistics as JSON.
    """

    if output_path is None:
        output_path = (
            BASE_DIR
            / "reports"
            / "prediction_logging_report.json"
        )

    output_path = Path(output_path)

    output_path.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    if records is None:
        records = read_prediction_logs()

    report = {
        "project": "CareKart",
        "module": "Prediction Logging",
        "generated_at": get_timestamp(),
        "log_file": str(DEFAULT_LOG_FILE),
        "summary": generate_prediction_summary(records),
    }

    with open(
        output_path,
        "w",
        encoding="utf-8"
    ) as file:
        json.dump(
            report,
            file,
            indent=4,
            ensure_ascii=False,
            allow_nan=False
        )

    logger.info(
        "Prediction summary exported: %s",
        output_path
    )

    return report


# ---------------------------------------------------------
# DISPLAY SUMMARY
# ---------------------------------------------------------

def print_prediction_summary(summary):
    """
    Print prediction statistics in a readable format.
    """

    print("\n" + "=" * 55)
    print("       CAREKART PREDICTION LOG SUMMARY")
    print("=" * 55)

    print(
        "\nTotal Events:",
        summary["total_events"]
    )

    print(
        "Successful Predictions:",
        summary["successful_predictions"]
    )

    print(
        "Failed Predictions:",
        summary["failed_predictions"]
    )

    print(
        "Success Rate:",
        f"{summary['success_rate_percent']}%"
    )

    print(
        "Failure Rate:",
        f"{summary['failure_rate_percent']}%"
    )

    print(
        "Average Execution Time:",
        summary["average_execution_time_ms"],
        "ms"
    )

    print("\nRecommendation Distribution:")

    for recommendation, count in (
        summary["recommendation_distribution"].items()
    ):
        print(f"  {recommendation}: {count}")

    print("\nModel Versions:")

    for version, count in (
        summary["model_version_distribution"].items()
    ):
        print(f"  {version}: {count}")

    print("\n" + "=" * 55)


# ---------------------------------------------------------
# COMMAND-LINE INTERFACE
# ---------------------------------------------------------

def main():
    parser = argparse.ArgumentParser(
        description="CareKart Prediction Logger"
    )

    parser.add_argument(
        "--limit",
        type=int,
        default=10,
        help="Number of recent records to display"
    )

    parser.add_argument(
        "--type",
        choices=["SUCCESS", "ERROR"],
        default=None,
        help="Filter logs by event type"
    )

    parser.add_argument(
        "--export",
        action="store_true",
        help="Export the prediction summary JSON"
    )

    args = parser.parse_args()

    if args.limit < 1:
        parser.error("--limit must be greater than zero")

    records = read_prediction_logs(
        limit=args.limit,
        event_type=args.type
    )

    print("\nRecent Prediction Events:")

    if not records:
        print("No prediction events found.")

    else:
        for record in records:
            print(
                json.dumps(
                    record,
                    indent=2,
                    ensure_ascii=False
                )
            )

    all_records = read_prediction_logs()

    summary = generate_prediction_summary(
        all_records
    )

    print_prediction_summary(summary)

    if args.export:
        export_prediction_summary(
            records=all_records
        )


if __name__ == "__main__":
    main()
