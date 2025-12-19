import sqlite3
import os
from typing import List, Dict, Any, Optional
import json

DB_NAME = "providers.db"

def get_db_connection():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    # Table: providers_raw (Uploaded data)
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS providers_raw (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        provider_id TEXT UNIQUE,
        full_name TEXT,
        specialty TEXT,
        address TEXT,
        phone TEXT,
        npi TEXT,
        state TEXT,
        license_number TEXT,
        upload_batch_id TEXT
    )
    ''')

    # Table: providers_validated (After processing)
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS providers_validated (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        raw_id INTEGER,
        full_name_validated TEXT,
        address_validated TEXT,
        phone_validated TEXT,
        specialty_validated TEXT,
        validation_status TEXT, -- 'VERIFIED', 'NEEDS_REVIEW', 'REJECTED'
        confidence_score REAL,
        confidence_level TEXT, -- 'HIGH', 'MEDIUM', 'LOW'
        evidence_data JSON,    -- Stores sources (Google, NPI API responses)
        flag_reasons JSON,     -- List of why it needs review
        is_manual_override BOOLEAN DEFAULT 0,
        FOREIGN KEY (raw_id) REFERENCES providers_raw (id)
    )
    ''')

    # Table: audit_logs
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS audit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        event_type TEXT, -- 'UPLOAD', 'VALIDATION_START', 'VALIDATION_COMPLETE', 'MANUAL_REVIEW'
        details TEXT
    )
    ''')

    conn.commit()
    conn.close()

def reset_db():
    if os.path.exists(DB_NAME):
        os.remove(DB_NAME)
    init_db()
