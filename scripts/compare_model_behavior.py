import csv
from pathlib import Path
from collections import Counter

ROOT = Path(__file__).resolve().parents[1]

FILES = {
    "Indian Food ViT": ROOT / "reports/indian_food_vit_predictions.csv",
    "Food-101 ViT": ROOT / "reports/food101_diagnostic_predictions.csv"
}

for model_name, path in FILES.items():
    print("\n" + "=" * 65)
    print(model_name)
    print("=" * 65)

    with path.open("r", encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))

    for category in ["non_food", "food", "unsupported_food"]:
        selected = [r for r in rows if r["category"] == category]

        print(f"\n{category.upper()} ({len(selected)} images)")

        for row in selected:
            print(
                "Image:", Path(row["filename"]).name,
                "| Prediction:", row["top1_prediction"],
                "| Confidence:", row["top1_confidence"]
            )

        if selected:
            distribution = Counter(
                r["top1_prediction"] for r in selected
            )
            print("Prediction distribution:", dict(distribution))

