import sys
import time
import torch
from PIL import Image
from transformers import AutoImageProcessor, AutoModelForImageClassification

MODEL_ID = "SeyedAli/Food-Image-Classification-VIT"


def predict_food(image_path):
    print("Loading pretrained model...")

    processor = AutoImageProcessor.from_pretrained(MODEL_ID)
    model = AutoModelForImageClassification.from_pretrained(MODEL_ID)

    model.eval()
    model.to("cpu")

    print("Opening image:", image_path)

    image = Image.open(image_path).convert("RGB")

    inputs = processor(images=image, return_tensors="pt")

    start = time.perf_counter()

    with torch.inference_mode():
        outputs = model(**inputs)
        probabilities = torch.softmax(outputs.logits, dim=-1)[0]

    elapsed = time.perf_counter() - start

    top_results = torch.topk(probabilities, k=5)

    print("\n========== FOOD PREDICTIONS ==========")
    print("Image size:", image.size)
    print("Inference time:", round(elapsed, 2), "seconds")

    for rank, (index, score) in enumerate(
        zip(top_results.indices.tolist(), top_results.values.tolist()),
        start=1
    ):
        label = model.config.id2label[index]

        print(
            f"{rank}. {label.replace('_', ' ').title()} "
            f"- {score * 100:.2f}%"
        )

    print("\nPrediction test completed.")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(
            'Usage: python scripts/test_food_prediction.py "path-to-image.jpg"'
        )
        sys.exit(1)

    try:
        predict_food(sys.argv[1])
    except Exception as error:
        print("Prediction failed:", str(error))
        sys.exit(1)
