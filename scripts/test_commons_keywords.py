import json
import urllib.parse
import urllib.request

CATEGORIES = {
    "vehicles": ["automobile", "motor vehicle", "car photograph"],
    "documents": ["passport", "identity card", "document"],
    "electronics": ["laptop", "mobile phone", "computer"],
    "furniture": ["chair", "wooden table", "sofa"],
    "animals": ["dog photograph", "cat photograph", "wildlife"],
    "nature": ["tree photograph", "forest", "plant"],
    "other_objects": ["glass bottle", "water bottle", "household object"],
}

HEADERS = {
    "User-Agent": "NutriFitDatasetResearch/1.0 (educational research)"
}

for category, terms in CATEGORIES.items():
    print("\n" + "=" * 60)
    print("CATEGORY:", category.upper())

    for term in terms:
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

            print("\nKeyword:", term, "| Results:", len(results))

            for item in results[:3]:
                print(" -", item.get("title"))

        except Exception as exc:
            print("\nKeyword:", term, "| ERROR:", str(exc))

print("\nDiagnostic complete. No images downloaded.")
