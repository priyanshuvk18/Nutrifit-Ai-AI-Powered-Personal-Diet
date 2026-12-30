import json
import urllib.parse
import urllib.request

CATEGORIES = {
    "vehicles": "car",
    "documents": "passport",
    "electronics": "laptop",
    "furniture": "chair",
    "animals": "dog",
    "nature": "tree",
    "other_objects": "bottle",
}

HEADERS = {
    "User-Agent": "NutriFitDatasetResearch/1.0 (educational research)"
}

for category, term in CATEGORIES.items():
    print("\n" + "=" * 60)
    print(category.upper(), "| Search:", term)

    params = {
        "action": "query",
        "generator": "search",
        "gsrsearch": "filetype:bitmap " + term,
        "gsrnamespace": 6,
        "gsrlimit": 10,
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata",
        "format": "json",
    }

    url = (
        "https://commons.wikimedia.org/w/api.php?"
        + urllib.parse.urlencode(params)
    )

    try:
        request = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(request, timeout=30) as response:
            data = json.loads(response.read().decode("utf-8"))

        pages = data.get("query", {}).get("pages", {})
        print("Search candidates:", len(pages))

        for page in list(pages.values())[:5]:
            info = page.get("imageinfo", [{}])[0]
            metadata = info.get("extmetadata", {})
            license_name = metadata.get(
                "LicenseShortName", {}
            ).get("value", "MISSING")

            print(
                "Title:", page.get("title"),
                "| License:", license_name,
                "| MIME:", info.get("mime"),
                "| Size:", info.get("width"), "x", info.get("height")
            )

    except Exception as exc:
        print("ERROR:", str(exc))

print("\nDiagnostic completed. No images downloaded.")
