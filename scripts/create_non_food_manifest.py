import csv
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "data" / "non_food_collection_manifest.csv"

categories = {
    "vehicles": 30,
    "documents": 30,
    "electronics": 30,
    "furniture": 30,
    "animals": 30,
    "nature": 30,
    "other_objects": 30,
}

if OUTPUT.exists():
    raise SystemExit(
        f"Manifest already exists: {OUTPUT}\n"
        "Existing file was not modified."
    )

fields = [
    "sample_id",
    "category",
    "filename",
    "source_url",
    "license",
    "license_verified",
    "status",
]

rows = []
sample_id = 1

for category, count in categories.items():
    for _ in range(count):
        rows.append({
            "sample_id": f"NF-{sample_id:03d}",
            "category": category,
            "filename": "",
            "source_url": "",
            "license": "",
            "license_verified": "no",
            "status": "pending",
        })
        sample_id += 1

OUTPUT.parent.mkdir(parents=True, exist_ok=True)

with OUTPUT.open("w", newline="", encoding="utf-8-sig") as f:
    writer = csv.DictWriter(f, fieldnames=fields)
    writer.writeheader()
    writer.writerows(rows)

print("Manifest created successfully!")
print(f"File: {OUTPUT}")
print(f"Total planned samples: {len(rows)}")
print("Categories:", len(categories))
