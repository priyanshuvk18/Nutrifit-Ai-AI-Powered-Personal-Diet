import csv
import hashlib
from pathlib import Path
from collections import Counter
from PIL import Image, UnidentifiedImageError

ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / "data" / "food_validation" / "non_food"
REPORT_FILE = ROOT / "reports" / "non_food_dataset_audit.csv"

CATEGORIES = [
    "vehicles", "documents", "electronics",
    "furniture", "animals", "nature", "other_objects"
]

EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}
MIN_WIDTH = 224
MIN_HEIGHT = 224

def sha256(path):
    digest = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()

files = []

# Existing images directly inside non_food root
for path in DATA_DIR.iterdir():
    if path.is_file() and path.suffix.lower() in EXTENSIONS:
        files.append(("uncategorized_existing", path))

# Images inside category folders
for category in CATEGORIES:
    folder = DATA_DIR / category
    for path in folder.rglob("*"):
        if path.is_file() and path.suffix.lower() in EXTENSIONS:
            files.append((category, path))

files.sort(key=lambda item: str(item[1]).lower())

rows = []
seen = {}
counts = Counter()

for category, path in files:
    status = "valid"
    width = height = ""
    image_format = ""
    duplicate_of = ""

    try:
        with Image.open(path) as img:
            img.verify()

        with Image.open(path) as img:
            width, height = img.size
            image_format = img.format or ""

        digest = sha256(path)

        if digest in seen:
            status = "duplicate"
            duplicate_of = seen[digest]
        else:
            seen[digest] = str(path.relative_to(ROOT))

        if status == "valid" and (
            width < MIN_WIDTH or height < MIN_HEIGHT
        ):
            status = "too_small"

    except (UnidentifiedImageError, OSError, ValueError):
        status = "corrupt"

    counts[status] += 1

    rows.append({
        "category": category,
        "filename": str(path.relative_to(ROOT)),
        "width": width,
        "height": height,
        "format": image_format,
        "status": status,
        "duplicate_of": duplicate_of,
    })

REPORT_FILE.parent.mkdir(parents=True, exist_ok=True)

with REPORT_FILE.open("w", newline="", encoding="utf-8-sig") as f:
    writer = csv.DictWriter(
        f,
        fieldnames=[
            "category", "filename", "width", "height",
            "format", "status", "duplicate_of"
        ]
    )
    writer.writeheader()
    writer.writerows(rows)

print("\nCORRECTED NON-FOOD AUDIT")
print("=" * 45)

for category in ["uncategorized_existing"] + CATEGORIES:
    selected = [r for r in rows if r["category"] == category]
    valid = sum(r["status"] == "valid" for r in selected)
    print(f"{category:22} Total: {len(selected):3} | Valid: {valid:3}")

print("-" * 45)
print("Total images :", len(rows))
print("Valid        :", counts["valid"])
print("Too small    :", counts["too_small"])
print("Corrupt      :", counts["corrupt"])
print("Duplicates   :", counts["duplicate"])
print("\nReport:", REPORT_FILE)
