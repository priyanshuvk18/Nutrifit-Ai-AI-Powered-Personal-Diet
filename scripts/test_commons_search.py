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
    print("\n" + "=" * 55)
    print(category.upper())

    params = {
        "action": "query",
        "list": "search",
        "srsearch": term,
        "srnamespace": 6,
        "srlimit": 10,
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

        results = data.get("query", {}).get("search", [])

        print("Results:", len(results))

        for item in results[:5]:
            print("-", item.get("title"))

    except Exception as exc:
        print("ERROR:", str(exc))

print("\nSearch diagnostic completed. No files changed.")
