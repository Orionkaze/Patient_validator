import sqlite3
import json

conn = sqlite3.connect('providers.db')
cursor = conn.cursor()

cursor.execute("SELECT id, flag_reasons, validation_status FROM providers_validated ORDER BY id DESC LIMIT 5")
rows = cursor.fetchall()

print("--- AI VERIFICATION ---")
found_ai = False
for row in rows:
    pid, reasons_json, status = row
    reasons = json.loads(reasons_json)
    print(f"ID: {pid}, Status: {status}")
    print(f"Reasons: {reasons}")
    
    for r in reasons:
        if isinstance(r, str) and r.startswith("AI:"):
            found_ai = True

if found_ai:
    print("\nSUCCESS: Found AI generated reasoning!")
else:
    print("\nFAIL: No AI reasoning found.")
    
conn.close()
