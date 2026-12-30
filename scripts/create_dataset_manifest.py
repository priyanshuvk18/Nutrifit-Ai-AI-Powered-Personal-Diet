from pathlib import Path
import csv

ROOT = Path(__file__).resolve().parents[1]
DATASET = ROOT / "data" / "food_validation"
OUTPUT = ROOT / "data" / "dataset_manifest.csv"

categories = ["food", "non_food", "unsupported_food"]
extensions = {".jpg", ".jpeg", ".png", ".webp"}

rows = []

for category in categories:
    folder = DATASET / category

    for path in sorted(folder.rglob("*")):
        if path.is_file() and path.suffix.lower() in extensions:
            rows.append({
                "filename": str(path.relative_to(ROOT)),
                "category": category,
                "source": "User-provided local image",
                "source_url": "",
                "license": "Not verified",
                "attribution": "",
                "usage_status": "Internal validation only"
            })

with OUTPUT.open("w", newline="", encoding="utf-8-sig") as file:
    writer = csv.DictWriter(
        file,
        fieldnames=[
            "filename", "category", "source", "source_url",
            "license", "attribution", "usage_status"
        ]
    )
    writer.writeheader()
    writer.writerows(rows)

print(f"Manifest created: {OUTPUT}")
print(f"Images registered: {len(rows)}")
