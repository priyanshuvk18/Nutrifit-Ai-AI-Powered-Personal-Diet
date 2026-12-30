import torch
from transformers import AutoImageProcessor, AutoModelForImageClassification

MODEL_ID = "SeyedAli/Food-Image-Classification-VIT"

print("Loading image processor...")
processor = AutoImageProcessor.from_pretrained(MODEL_ID)

print("Downloading/loading pretrained model...")
model = AutoModelForImageClassification.from_pretrained(MODEL_ID)

model.eval()
model.to("cpu")

print("\n========== MODEL VERIFICATION ==========")
print("Model ID:", MODEL_ID)
print("Architecture:", model.config.model_type)
print("Number of classes:", model.config.num_labels)
print("Parameters:", sum(p.numel() for p in model.parameters()))
print("Device:", next(model.parameters()).device)
print("Evaluation mode:", not model.training)

print("\nSample labels:")
for index, label in list(model.config.id2label.items())[:10]:
    print(index, ":", label)

print("\nSUCCESS: Pretrained food model loaded successfully.")
