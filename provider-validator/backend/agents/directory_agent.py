import sqlite3
from database import get_db_connection
import json

class DirectoryManagementAgent:
    """
    Handles persistence and logging.
    """

    def save_results(self, raw_data_id, validated_data, score, level, reasons, status, evidence):
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute('''
            INSERT INTO providers_validated 
            (raw_id, full_name_validated, address_validated, phone_validated, specialty_validated,
             validation_status, confidence_score, confidence_level, flag_reasons, evidence_data)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            raw_data_id,
            validated_data['full_name'],
            validated_data['address'],
            validated_data['phone'],
            validated_data['specialty'],
            status,
            score,
            level,
            json.dumps(reasons),
            json.dumps(evidence)
        ))

        conn.commit()
        conn.close()

    def log_audit(self, event_type, details):
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("INSERT INTO audit_logs (event_type, details) VALUES (?, ?)", (event_type, details))
        conn.commit()
        conn.close()
