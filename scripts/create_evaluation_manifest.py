import csv
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AUDIT = ROOT / "data" / "dataset_audit.csv"
MANIFEST = ROOT / "data" / "dataset_manifest.csv"
OUTPUT = ROOT / "data" / "evaluation_manifest.csv"

def normalize_name(value):
    return str(value).replace("\\", "/").split("/")[-1].lower()

with AUDIT.open("r", encoding="utf-8-sig", newline="") as f:
    audit_rows = list(csv.DictReader(f))

duplicate_keys = {
    (row["category"].strip().lower(), normalize_name(row["filename"]))
    for row in audit_rows
    if row["duplicate_of"].strip()
}

with MANIFEST.open("r", encoding="utf-8-sig", newline="") as f:
    manifest_rows = list(csv.DictReader(f))

evaluation_rows = []
excluded = []

for row in manifest_rows:
    key = (
        row["category"].strip().lower(),
        normalize_name(row["filename"])
    )

    if key in duplicate_keys:
        excluded.append(row["filename"])
        continue

    if not (ROOT / row["filename"]).is_file():
        continue

    evaluation_rows.append(row)

if len(excluded) != len(duplicate_keys):
    raise RuntimeError(
        f"Duplicate mismatch: expected {len(duplicate_keys)}, "
        f"excluded {len(excluded)}"
    )

with OUTPUT.open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=evaluation_rows[0].keys())
    writer.writeheader()
    writer.writerows(evaluation_rows)

print("Evaluation manifest created.")
print("Excluded duplicates:", len(excluded))
for filename in excluded:
    print("Excluded:", filename)

print("Evaluation images:", len(evaluation_rows))
print("Output:", OUTPUT)

if len(evaluation_rows) != 63:
    raise RuntimeError("Expected 63 evaluation images. Please investigate.")
