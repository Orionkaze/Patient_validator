import sqlite3
import pandas as pd

try:
    conn = sqlite3.connect('providers.db')
    cursor = conn.cursor()
    
    print("--- ROW COUNTS ---")
    cursor.execute("SELECT count(*) FROM providers_raw")
    print(f"Raw Providers: {cursor.fetchone()[0]}")
    
    cursor.execute("SELECT count(*) FROM providers_validated")
    print(f"Validated Providers: {cursor.fetchone()[0]}")
    
    print("\n--- RECENT AUDIT LOGS ---")
    cursor.execute("SELECT * FROM audit_logs ORDER BY id DESC LIMIT 5")
    for row in cursor.fetchall():
        print(row)
        
    conn.close()
except Exception as e:
    print(f"Error: {e}")
