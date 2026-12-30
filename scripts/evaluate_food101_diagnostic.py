import csv
import torch
from pathlib import Path
from PIL import Image
from transformers import AutoImageProcessor, AutoModelForImageClassification

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "data" / "evaluation_manifest.csv"
OUTPUT = ROOT / "reports" / "food101_diagnostic_predictions.csv"

MODEL_ID = "SeyedAli/Food-Image-Classification-VIT"

with MANIFEST.open("r", encoding="utf-8-sig", newline="") as f:
    rows = list(csv.DictReader(f))

processor = AutoImageProcessor.from_pretrained(MODEL_ID)
model = AutoModelForImageClassification.from_pretrained(MODEL_ID)
model.eval()

id2label = model.config.id2label
results = []

print("Evaluating Food-101 on", len(rows), "images")

for i, row in enumerate(rows, 1):
    path = ROOT / row["filename"]

    with Image.open(path) as img:
        image = img.convert("RGB")

    inputs = processor(images=image, return_tensors="pt")

    with torch.inference_mode():
        logits = model(**inputs).logits
        probabilities = torch.softmax(logits, dim=-1)[0]

    scores, indices = torch.topk(probabilities, k=5)

    results.append({
        "filename": row["filename"],
        "category": row["category"],
        "dataset_label": row.get("dataset_label", ""),
        "top1_prediction": id2label[int(indices[0])],
        "top1_confidence": round(float(scores[0]), 6),
        "top5_predictions": " | ".join(
            f"{id2label[int(idx)]}:{float(score):.6f}"
            for score, idx in zip(scores, indices)
        )
    })

    if i % 10 == 0 or i == len(rows):
        print(f"Processed {i}/{len(rows)}")

OUTPUT.parent.mkdir(parents=True, exist_ok=True)

with OUTPUT.open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=results[0].keys())
    writer.writeheader()
    writer.writerows(results)

print("\nPredictions saved:", OUTPUT)
print("Total predictions:", len(results))
print("\nTop prediction distribution:")

from collections import Counter
for label, count in Counter(
    r["top1_prediction"] for r in results
).most_common(15):
    print(label, ":", count)
