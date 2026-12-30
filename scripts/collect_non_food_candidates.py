import json
import time
import urllib.parse
import urllib.request
import urllib.error

CATEGORIES = {
    "vehicles": "motorcar",
    "documents": "passport",
    "electronics": "laptop",
    "furniture": "furniture",
    "animals": "dog",
    "nature": "forest",
    "other_objects": "bottle",
}

HEADERS = {
    "User-Agent": "NutriFitDatasetResearch/1.0 (educational research)"
}

for category, term in CATEGORIES.items():
    print("\n" + "=" * 55)
    print(category.upper(), "|", term)

    params = {
        "action": "query",
        "list": "search",
        "srsearch": term,
        "srnamespace": 6,
        "srlimit": 5,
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
        print("Candidates:", len(results))

        for item in results:
            print("-", item.get("title"))

    except urllib.error.HTTPError as exc:
        print("HTTP ERROR:", exc.code)
        if exc.code == 429:
            print("Rate limited. Stopping further requests.")
            break

    except Exception as exc:
        print("ERROR:", str(exc))

    time.sleep(10)

print("\nSearch completed. No images downloaded.")
