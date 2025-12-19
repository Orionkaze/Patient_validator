import os

file_path = '.env'

try:
    # Try reading as utf-16 (common notepad format)
    with open(file_path, 'r', encoding='utf-16') as f:
        content = f.read()
except UnicodeError:
    try:
        # Try utf-8-sig (utf-8 with BOM)
        with open(file_path, 'r', encoding='utf-8-sig') as f:
            content = f.read()
    except UnicodeError:
        # Try latin-1 as fallback
        with open(file_path, 'r', encoding='latin-1') as f:
            content = f.read()

# Write back as standard utf-8
with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content.strip())

print("Successfully converted .env to UTF-8")
