from fastapi import FastAPI, UploadFile, File, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import csv
import io
import uuid
import sqlite3
from typing import List

from database import init_db, get_db_connection
from models import ProviderRaw, DashboardStats, ValidationResult
from agents.validation_agent import ValidationAgent
from agents.scoring_engine import ScoringEngine
from agents.qa_agent import QAAgent
from agents.directory_agent import DirectoryManagementAgent


app = FastAPI(title="Agentic Provider Validator")
@app.get("/")
def root():
    return {"status": "ok", "message": "Backend alive"}


# CORS for Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



@app.on_event("startup")
def startup():
    init_db()

@app.get("/")
def health_check():
    return {"status": "ok", "system": "Agentic Provider Validator"}

@app.post("/upload")
async def upload_providers(file: UploadFile = File(...)):
    directory_mgr = DirectoryManagementAgent()
    """
    Parses CSV and saves raw providers to DB.
    Returns a batch_id to track processing.
    """
    content = await file.read()
    try:
        decoded = content.decode('utf-8')
    except UnicodeDecodeError:
        # Fallback to latin-1 for legacy systems or simple replacement
        decoded = content.decode('latin-1')
        
    reader = csv.DictReader(io.StringIO(decoded))
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    batch_id = str(uuid.uuid4())
    count = 0
    skipped_count = 0
    
    for row in reader:
        try:
            # Basic mapping to DB schema
            cursor.execute('''
                INSERT INTO providers_raw (provider_id, full_name, specialty, address, phone, npi, state, license_number, upload_batch_id)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                row.get('provider_id'),
                row.get('full_name'),
                row.get('specialty'),
                row.get('address'),
                row.get('phone'),
                row.get('npi'),
                row.get('state'),
                row.get('license_number'),
                batch_id
            ))
            count += 1
        except sqlite3.IntegrityError:
            print(f"DEBUG: Skipping duplicate provider_id {row.get('provider_id')}")
            skipped_count += 1
        except Exception as e:
            # Catch other potential DB errors
            print(f"DEBUG: DB Error: {e}")
            raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    
    conn.commit()
    conn.close()
    
    directory_mgr.log_audit("UPLOAD", f"Uploaded batch {batch_id} with {count} records. Skipped {skipped_count} duplicates.")
    
    return {"batch_id": batch_id, "record_count": count, "skipped_count": skipped_count}

@app.post("/validate/{batch_id}")
async def trigger_validation(batch_id: str, background_tasks: BackgroundTasks):
    print(f"DEBUG: Trigger received for batch {batch_id}")
    directory_mgr = DirectoryManagementAgent()
    directory_mgr.log_audit("VALIDATION_START", f"Starting validation for batch {batch_id}")

    background_tasks.add_task(run_validation_workflow, batch_id)
    return {"status": "processing_started", "batch_id": batch_id}


def run_validation_workflow(batch_id: str):
    print(f"DEBUG: Background task started for {batch_id}")
    try:
        validator = ValidationAgent()
        scorer = ScoringEngine()
        qa = QAAgent()
        directory_mgr = DirectoryManagementAgent()

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM providers_raw WHERE upload_batch_id = ?", (batch_id,))
        rows = cursor.fetchall()
        conn.close()
        
        print(f"DEBUG: Found {len(rows)} rows for batch {batch_id}")

        for row in rows:
            row_dict = dict(row)
            print(f"DEBUG: Processing row {row_dict.get('id', 'unknown')}")
            
            # 1. Validation Agent
            validated_data, evidence = validator.validate_provider(row_dict)
            
            # 2. Scoring Engine
            score, level, reasons = scorer.calculate_score(evidence, row_dict, validated_data)
            
            # 3. QA Agent
            status = qa.evaluate(score, reasons, evidence)
            
            # 4. Directory Management Agent (Save)
            directory_mgr.save_results(row_dict['id'], validated_data, score, level, reasons, status, evidence)
            print(f"DEBUG: Saved result for row {row_dict['id']}")

        directory_mgr.log_audit("VALIDATION_COMPLETE", f"Completed validation for batch {batch_id}")
        print("DEBUG: workflow complete")
    except Exception as e:
        print(f"DEBUG: Error in workflow: {e}")
        import traceback
        traceback.print_exc()

@app.get("/stats", response_model=DashboardStats)
def get_dashboard_stats():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT COUNT(*) FROM providers_validated")
    total = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM providers_validated WHERE validation_status = 'VERIFIED'")
    verified = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM providers_validated WHERE validation_status = 'NEEDS_REVIEW'")
    needs_review = cursor.fetchone()[0]
    
    cursor.execute("SELECT AVG(confidence_score) FROM providers_validated")
    avg_score = cursor.fetchone()[0] or 0.0
    
    conn.close()
    
    return {
        "total_processed": total,
        "verified_count": verified,
        "needs_review_count": needs_review,
        "avg_confidence_score": round(avg_score, 1)
    }

@app.get("/providers")
def get_providers(status: str = None, limit: int = 1000):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    query = "SELECT * FROM providers_validated"
    params = []
    
    if status:
        query += " WHERE validation_status = ?"
        params.append(status)
        
    query += " ORDER BY id DESC LIMIT ?"
    params.append(limit)
    
    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()
    
    result = []
    for row in rows:
        # Convert row to dict and parse JSON fields for frontend
        import json
        r = dict(row)
        r['evidence_data'] = json.loads(r['evidence_data'])
        r['flag_reasons'] = json.loads(r['flag_reasons'])
        result.append(r)
        
    return result
