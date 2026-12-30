import csv
from pathlib import Path
from PIL import Image
import torch
from transformers import AutoImageProcessor, AutoModelForImageClassification

ROOT = Path(__file__).resolve().parents[1]
DATASET = ROOT / "data" / "food_validation"
OUTPUT = ROOT / "data" / "food_validation_results.csv"

MODELS = {
    "food101_vit": "SeyedAli/Food-Image-Classification-VIT",
    "indian_food_vit": "dima806/indian_food_image_detection",
}

device = torch.device("cpu")
results = []

for model_name, model_id in MODELS.items():
    print(f"\nLoading model: {model_name}")

    processor = AutoImageProcessor.from_pretrained(model_id)
    model = AutoModelForImageClassification.from_pretrained(model_id)
    model.to(device)
    model.eval()

    for category in ["food", "non_food", "unsupported_food"]:
        folder = DATASET / category

        for image_path in sorted(folder.iterdir()):
            if image_path.suffix.lower() not in {
                ".jpg", ".jpeg", ".png", ".webp"
            }:
                continue

            try:
                image = Image.open(image_path).convert("RGB")
                inputs = processor(images=image, return_tensors="pt")
                inputs = {key: value.to(device) for key, value in inputs.items()}

                with torch.inference_mode():
                    logits = model(**inputs).logits
                    probabilities = torch.softmax(logits, dim=-1)
                    top_values, top_indices = torch.topk(
                        probabilities, k=min(5, probabilities.shape[-1])
                    )

                labels = model.config.id2label
                top_predictions = []

                for score, index in zip(
                    top_values[0].tolist(),
                    top_indices[0].tolist()
                ):
                    label = labels.get(index, labels.get(str(index), str(index)))
                    top_predictions.append(f"{label}:{score:.4f}")

                top1_label = labels.get(
                    top_indices[0][0].item(),
                    str(top_indices[0][0].item())
                )
                top1_score = top_values[0][0].item()

                results.append({
                    "model": model_name,
                    "actual_category": category,
                    "image": image_path.name,
                    "top1_prediction": top1_label,
                    "top1_score": round(top1_score, 4),
                    "top5": " | ".join(top_predictions),
                })

                print(
                    f"{category:18} | {image_path.name:25} | "
                    f"{top1_label:25} | {top1_score:.2%}"
                )

            except Exception as error:
                print(f"ERROR: {image_path.name}: {error}")

    del model
    del processor

with OUTPUT.open("w", newline="", encoding="utf-8-sig") as file:
    writer = csv.DictWriter(
        file,
        fieldnames=[
            "model", "actual_category", "image",
            "top1_prediction", "top1_score", "top5"
        ]
    )
    writer.writeheader()
    writer.writerows(results)

print(f"\nEvaluation complete. Results saved to: {OUTPUT}")
print(f"Total predictions: {len(results)}")
