from datasets import load_dataset
from pathlib import Path
from collections import defaultdict
from PIL import Image
import random
import csv

ROOT = Path(__file__).resolve().parents[1]
DATASET_ID = "bharat-raghunathan/indian-foods-dataset"

SUPPORTED = {"biryani", "jalebi", "kofta", "naan"}
TARGET_PER_GROUP = 30
SEED = 42

FOOD_DIR = ROOT / "data" / "food_validation" / "food"
UNSUPPORTED_DIR = ROOT / "data" / "food_validation" / "unsupported_food"
MANIFEST = ROOT / "data" / "dataset_manifest.csv"

FOOD_DIR.mkdir(parents=True, exist_ok=True)
UNSUPPORTED_DIR.mkdir(parents=True, exist_ok=True)

print("Loading official test split only...")
dataset = load_dataset(DATASET_ID, split="test")

print("Test split rows:", len(dataset))

labels = dataset.features["label"].names
buckets = defaultdict(list)

for row in dataset:
    label = labels[row["label"]]
    group = "supported" if label in SUPPORTED else "unsupported"
    buckets[group].append((row["image"], label))

rng = random.Random(SEED)

selected = {}

for group in ["supported", "unsupported"]:
    rng.shuffle(buckets[group])
    selected[group] = buckets[group][:TARGET_PER_GROUP]
    print(f"{group}: selected {len(selected[group])}")

if any(len(selected[group]) < TARGET_PER_GROUP for group in selected):
    raise RuntimeError("Not enough test images available. No files saved.")

existing = []
if MANIFEST.exists():
    with MANIFEST.open("r", encoding="utf-8-sig", newline="") as f:
        existing = list(csv.DictReader(f))

existing_files = {row.get("filename") for row in existing}
new_rows = []

for group, items in selected.items():
    output_dir = FOOD_DIR if group == "supported" else UNSUPPORTED_DIR

    for index, (image, label) in enumerate(items, start=1):
        safe_label = label.replace(" ", "_")
        filename = f"indian_test_{safe_label}_{index:03}.jpg"
        destination = output_dir / filename
        relative_path = str(destination.relative_to(ROOT))

        if relative_path in existing_files or destination.exists():
            print("SKIPPED existing:", filename)
            continue

        if image.mode != "RGB":
            image = image.convert("RGB")

        image.save(destination, format="JPEG", quality=95)

        new_rows.append({
            "filename": relative_path,
            "category": "food" if group == "supported" else "unsupported_food",
            "source": DATASET_ID,
            "source_url": f"https://huggingface.co/datasets/{DATASET_ID}",
            "license": "CC0-1.0 (dataset card declaration; verify provenance)",
            "attribution": "Dataset curator: Anshul Mehta",
            "usage_status": "Internal validation; provenance review required",
            "dataset_label": label
        })

fieldnames = [
    "filename", "category", "source", "source_url",
    "license", "attribution", "usage_status", "dataset_label"
]

for row in existing:
    for field in fieldnames:
        row.setdefault(field, "")

combined = existing + new_rows

with MANIFEST.open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(combined)

print("\nDownload complete.")
print("New images saved:", len(new_rows))
print("Manifest entries:", len(combined))
