import csv
import hashlib
import json
import time
import urllib.parse
import urllib.request
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "data" / "food_validation" / "non_food"
REPORT = ROOT / "data" / "non_food_pilot_downloads.csv"

CATEGORIES = {
    "vehicles": "car vehicle photograph",
    "documents": "passport paper document photograph",
    "electronics": "laptop camera electronic device photograph",
    "furniture": "chair sofa table furniture photograph",
    "animals": "dog cat animal wildlife photograph",
    "nature": "tree flower landscape nature photograph",
    "other_objects": "bottle clock household object photograph",
}

ALLOWED = ("CC0", "Public domain", "CC BY ")
HEADERS = {
    "User-Agent": "NutriFitDatasetResearch/1.0 (educational dataset research)"
}

def get_json(url):
    request = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.loads(response.read().decode("utf-8"))

def download(url):
    request = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(request, timeout=45) as response:
        return response.read()

def sha256(data):
    return hashlib.sha256(data).hexdigest()

if REPORT.exists():
    raise SystemExit(
        f"Pilot report already exists: {REPORT}\n"
        "No files were changed. Review the existing report first."
    )

rows = []
global_hashes = set()

for category, search_term in CATEGORIES.items():
    folder = BASE / category
    folder.mkdir(parents=True, exist_ok=True)

    print(f"\nSearching: {category}")
    params = {
        "action": "query",
        "generator": "search",
        "gsrsearch": "filetype:bitmap " + search_term,
        "gsrnamespace": 6,
        "gsrlimit": 30,
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata",
        "iiurlwidth": 640,
        "format": "json",
    }

    api_url = (
        "https://commons.wikimedia.org/w/api.php?"
        + urllib.parse.urlencode(params)
    )

    try:
        result = get_json(api_url)
    except Exception as exc:
        print("Search failed:", exc)
        continue

    pages = result.get("query", {}).get("pages", {})
    candidates = sorted(
        pages.values(),
        key=lambda p: p.get("title", "")
    )

    saved = 0

    for page in candidates:
        if saved >= 2:
            break

        info_list = page.get("imageinfo", [])
        if not info_list:
            continue

        info = info_list[0]
        metadata = info.get("extmetadata", {})

        def meta(key):
            return metadata.get(key, {}).get("value", "")

        license_name = meta("LicenseShortName").strip()
        license_url = meta("LicenseUrl").strip()

        if not (
            license_name.startswith(ALLOWED)
            and license_url
        ):
            continue

        mime = info.get("mime", "")
        if mime not in ("image/jpeg", "image/png", "image/webp"):
            continue

        width = info.get("width", 0)
        height = info.get("height", 0)

        if width < 224 or height < 224:
            continue

        image_url = info.get("thumburl") or info.get("url")
        if not image_url:
            continue

        try:
            content = download(image_url)

            if sha256(content) in global_hashes:
                continue

            from io import BytesIO
            with Image.open(BytesIO(content)) as img:
                img.verify()

            with Image.open(BytesIO(content)) as img:
                if img.width < 224 or img.height < 224:
                    continue

            extension = {
                "image/jpeg": ".jpg",
                "image/png": ".png",
                "image/webp": ".webp",
            }[mime]

            filename = f"commons_{category}_{saved + 1:03d}{extension}"
            destination = folder / filename

            if destination.exists():
                continue

            destination.write_bytes(content)
            global_hashes.add(sha256(content))

            rows.append({
                "category": category,
                "filename": str(destination.relative_to(ROOT)),
                "commons_title": page.get("title", ""),
                "source_url": info.get("descriptionurl", ""),
                "license": license_name,
                "license_url": license_url,
                "artist": meta("Artist"),
                "credit": meta("Credit"),
                "license_verified": "manual_review_required",
                "status": "downloaded_pending_visual_review",
            })

            saved += 1
            print("Downloaded:", filename, "|", license_name)
            time.sleep(1)

        except Exception as exc:
            print("Skipped:", page.get("title", ""), "|", str(exc))

    print(f"Pilot images saved: {saved}/2")

fields = [
    "category", "filename", "commons_title", "source_url",
    "license", "license_url", "artist", "credit",
    "license_verified", "status"
]

with REPORT.open("w", newline="", encoding="utf-8-sig") as f:
    writer = csv.DictWriter(f, fieldnames=fields)
    writer.writeheader()
    writer.writerows(rows)

print("\nPILOT DOWNLOAD SUMMARY")
print("=" * 40)
print("Downloaded:", len(rows))
print("Categories:", len(set(r["category"] for r in rows)))
print("Manual license review required for every image.")
print("Manifest:", REPORT)
