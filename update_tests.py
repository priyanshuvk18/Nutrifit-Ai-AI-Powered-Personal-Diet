import glob
import re

for f in glob.glob('tests/test_*.py'):
    with open(f, 'r', encoding='utf-8') as file:
        content = file.read()
    
    # regex to replace client.post("/auth/xyz") with client.post("/api/auth/xyz")
    # this will match client.get, client.post, etc.
    def replacer(match):
        method = match.group(1)
        path = match.group(2)
        if not path.startswith('/api'):
            return f'client.{method}("/api{path}"'
        return match.group(0)

    new_content = re.sub(r'client\.(get|post|put|delete)\("(/[^"]*)"', replacer, content)
    
    with open(f, 'w', encoding='utf-8') as file:
        file.write(new_content)

print("Updated tests successfully.")
