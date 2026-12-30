import csv
import re
from pathlib import Path
from collections import Counter

import torch
from PIL import Image
from transformers import AutoImageProcessor, AutoModelForImageClassification

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "data" / "evaluation_manifest.csv"
OUTPUT_DIR = ROOT / "reports"
OUTPUT = OUTPUT_DIR / "indian_food_vit_predictions.csv"

MODEL_ID = "dima806/indian_food_image_detection"
SUPPORTED = {"biryani", "jalebi", "kofta", "naan"}

def normalize_label(value):
    value = str(value).strip().lower()
    value = re.sub(r"[\s-]+", "_", value)
    return value

if not MANIFEST.exists():
    raise FileNotFoundError(MANIFEST)

with MANIFEST.open("r", encoding="utf-8-sig", newline="") as f:
    rows = list(csv.DictReader(f))

if not rows:
    raise RuntimeError("Evaluation manifest is empty.")

print("Evaluation images:", len(rows))
print("Loading Indian Food ViT:", MODEL_ID)

processor = AutoImageProcessor.from_pretrained(MODEL_ID)
model = AutoModelForImageClassification.from_pretrained(MODEL_ID)
model.eval()
model.to("cpu")

id2label = model.config.id2label
print("Model classes:", len(id2label))

results = []

for index, row in enumerate(rows, start=1):
    image_path = ROOT / row["filename"]

    if not image_path.is_file():
        print("SKIPPED missing:", row["filename"])
        continue

    try:
        with Image.open(image_path) as img:
            image = img.convert("RGB")

        inputs = processor(images=image, return_tensors="pt")

        with torch.inference_mode():
            logits = model(**inputs).logits
            probabilities = torch.softmax(logits, dim=-1)[0]

        k = min(5, probabilities.numel())
        scores, indices = torch.topk(probabilities, k=k)

        top1_label = normalize_label(id2label[int(indices[0])])
        top1_score = float(scores[0])

        top5 = []
        for score, class_index in zip(scores, indices):
            label = normalize_label(id2label[int(class_index)])
            top5.append(f"{label}:{float(score):.6f}")

        results.append({
            "filename": row["filename"],
            "category": row["category"],
            "dataset_label": row.get("dataset_label", ""),
            "top1_prediction": top1_label,
            "top1_confidence": f"{top1_score:.6f}",
            "top1_is_supported_class": str(top1_label in SUPPORTED),
            "top5_predictions": " | ".join(top5)
        })

    except Exception as exc:
        print("ERROR:", row["filename"], str(exc))

    if index % 10 == 0 or index == len(rows):
        print(f"Processed {index}/{len(rows)}")

if not results:
    raise RuntimeError("No predictions generated.")

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

with OUTPUT.open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=results[0].keys())
    writer.writeheader()
    writer.writerows(results)

# Evaluate only images having known dataset labels.
supported_rows = [
    r for r in results
    if normalize_label(r["dataset_label"]) in SUPPORTED
]

unsupported_rows = [
    r for r in results
    if r["dataset_label"]
    and normalize_label(r["dataset_label"]) not in SUPPORTED
]

correct = sum(
    normalize_label(r["dataset_label"]) == r["top1_prediction"]
    for r in supported_rows
)

false_supported = sum(
    r["top1_prediction"] in SUPPORTED
    for r in unsupported_rows
)

print("\n" + "=" * 55)
print("INDIAN FOOD ViT EVALUATION SUMMARY")
print("=" * 55)

print("Predictions generated:", len(results))
print("Supported labeled samples:", len(supported_rows))
print("Unsupported labeled samples:", len(unsupported_rows))

if supported_rows:
    print(
        "Supported-class exact Top-1 accuracy:",
        f"{correct}/{len(supported_rows)}",
        f"({correct / len(supported_rows) * 100:.2f}%)"
    )

if unsupported_rows:
    print(
        "Unsupported samples predicted as one of the 4 supported classes:",
        f"{false_supported}/{len(unsupported_rows)}",
        f"({false_supported / len(unsupported_rows) * 100:.2f}%)"
    )

print("\nTop-1 prediction distribution:")
for label, count in Counter(
    r["top1_prediction"] for r in results
).most_common(15):
    print(f"{label}: {count}")

print("\nPrediction CSV:", OUTPUT)
print("\nNote: These are validation results, not training metrics.")
