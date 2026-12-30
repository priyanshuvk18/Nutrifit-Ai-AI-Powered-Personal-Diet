from datasets import load_dataset_builder

DATASET_ID = "bharat-raghunathan/indian-foods-dataset"

print("Inspecting dataset metadata...")

builder = load_dataset_builder(DATASET_ID)
info = builder.info

print("\nDataset:", DATASET_ID)
print("\nFeatures:")
print(info.features)

print("\nAvailable splits:")
if info.splits:
    for name, split in info.splits.items():
        print(f"{name}: {split.num_examples} images")
else:
    print("Split information unavailable")

print("\nDescription:")
print(info.description[:1500] if info.description else "Not available")

print("\nMetadata inspection complete. No images intentionally loaded.")
