from transformers import AutoConfig

MODEL_ID = "SeyedAli/Food-Image-Classification-VIT"

print("Loading Food-101 model configuration...")
config = AutoConfig.from_pretrained(MODEL_ID)

labels = config.id2label

print("\nTotal model classes:", len(labels))
print("\nFOOD-101 MODEL LABELS")
print("-" * 45)

for index in sorted(labels):
    print(index, ":", labels[index])

dataset_labels = {
    "biryani", "cholebhature", "dabeli", "dal", "dhokla",
    "dosa", "jalebi", "kathiroll", "kofta", "naan",
    "pakora", "paneer", "panipuri", "pavbhaji", "vadapav"
}

model_labels = {
    str(label).strip().lower().replace(" ", "_")
    for label in labels.values()
}

print("\nCOMMON EXACT LABELS")
print("-" * 45)
common = sorted(dataset_labels & model_labels)

print("Common classes:", len(common))
for label in common:
    print(label)

