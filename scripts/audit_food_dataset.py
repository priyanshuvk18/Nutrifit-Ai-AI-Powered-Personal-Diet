from pathlib import Path
from PIL import Image
import hashlib
import csv

ROOT = Path(__file__).resolve().parents[1]
DATASET = ROOT / "data" / "food_validation"
REPORT = ROOT / "data" / "dataset_audit.csv"

CATEGORIES = ["food", "non_food", "unsupported_food"]
EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
TARGET = 30

rows = []
hashes = {}
summary = {}

for category in CATEGORIES:
    folder = DATASET / category
    folder.mkdir(parents=True, exist_ok=True)

    files = [
        p for p in folder.rglob("*")
        if p.is_file() and p.suffix.lower() in EXTENSIONS
    ]

    valid_count = 0
    invalid_count = 0
    duplicate_count = 0

    for path in files:
        try:
            with Image.open(path) as image:
                image.verify()

            with Image.open(path) as image:
                width, height = image.size
                image_format = image.format

            digest = hashlib.sha256(path.read_bytes()).hexdigest()
            duplicate_of = hashes.get(digest)

            if duplicate_of:
                duplicate_count += 1
            else:
                hashes[digest] = str(path.relative_to(DATASET))

            valid_count += 1

            rows.append({
                "category": category,
                "filename": path.name,
                "status": "VALID",
                "width": width,
                "height": height,
                "format": image_format,
                "duplicate_of": duplicate_of or ""
            })

        except Exception as error:
            invalid_count += 1
            rows.append({
                "category": category,
                "filename": path.name,
                "status": f"INVALID: {error}",
                "width": "",
                "height": "",
                "format": "",
                "duplicate_of": ""
            })

    summary[category] = valid_count

    print(f"\n{category}")
    print(f"  Valid images:   {valid_count}")
    print(f"  Invalid images: {invalid_count}")
    print(f"  Duplicates:     {duplicate_count}")
    print(f"  Remaining:      {max(0, TARGET - valid_count)}")

with REPORT.open("w", newline="", encoding="utf-8-sig") as file:
    writer = csv.DictWriter(
        file,
        fieldnames=[
            "category", "filename", "status",
            "width", "height", "format", "duplicate_of"
        ]
    )
    writer.writeheader()
    writer.writerows(rows)

print("\nDataset audit complete.")
print(f"Report: {REPORT}")
print(f"Total valid images: {sum(summary.values())}")
