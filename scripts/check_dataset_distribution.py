import csv
from collections import Counter
from pathlib import Path

root = Path(__file__).resolve().parents[1]
manifest = root / "data" / "dataset_manifest.csv"

with manifest.open("r", encoding="utf-8-sig", newline="") as f:
    rows = list(csv.DictReader(f))

print("\nCATEGORY DISTRIBUTION")
print("-" * 40)
for category, count in Counter(r["category"] for r in rows).items():
    print(f"{category}: {count}")

print("\nDATASET LABEL DISTRIBUTION")
print("-" * 40)
labels = Counter(
    (r.get("dataset_label") or "Original image")
    for r in rows
)
for label, count in sorted(labels.items()):
    print(f"{label}: {count}")

print("\nMISSING FILE CHECK")
print("-" * 40)
missing = [
    r["filename"] for r in rows
    if not (root / r["filename"]).exists()
]
print("Missing files:", len(missing))
for name in missing:
    print(name)
