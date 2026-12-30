import sys
import time
import torch
from PIL import Image
from transformers import AutoImageProcessor, AutoModelForImageClassification

MODEL_ID = "dima806/indian_food_image_detection"

if len(sys.argv) < 2:
    print('Usage: python scripts/test_indian_food_model.py "image-path"')
    sys.exit(1)

print("Loading Indian food model...")
processor = AutoImageProcessor.from_pretrained(MODEL_ID)
model = AutoModelForImageClassification.from_pretrained(MODEL_ID)
model.eval()
model.to("cpu")

print("Classes:", model.config.num_labels)

image_path = sys.argv[1]
image = Image.open(image_path).convert("RGB")
inputs = processor(images=image, return_tensors="pt")

start = time.perf_counter()
with torch.inference_mode():
    outputs = model(**inputs)
    probs = torch.softmax(outputs.logits, dim=-1)[0]

elapsed = time.perf_counter() - start
top = torch.topk(probs, k=min(5, len(probs)))

print("\n========== INDIAN FOOD PREDICTIONS ==========")
print("Image:", image_path)
print("Inference time:", round(elapsed, 2), "seconds")

for rank, (idx, score) in enumerate(
    zip(top.indices.tolist(), top.values.tolist()), 1
):
    label = model.config.id2label[idx]
    print(f"{rank}. {label.replace('_', ' ').title()} - {score*100:.2f}%")

print("\n========== ALL MODEL LABELS ==========")
for idx, label in model.config.id2label.items():
    print(f"{idx}: {label}")
