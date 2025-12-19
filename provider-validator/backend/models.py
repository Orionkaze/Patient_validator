from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class ProviderRaw(BaseModel):
    provider_id: str
    full_name: str
    specialty: str
    address: str
    phone: str
    npi: str
    state: str
    license_number: str

class ValidationResult(BaseModel):
    provider_id: str
    full_name_validated: str
    address_validated: str
    phone_validated: str
    validation_status: str
    confidence_score: float
    confidence_level: str
    evidence_data: Dict[str, Any]
    flag_reasons: List[str]

class DashboardStats(BaseModel):
    total_processed: int
    verified_count: int
    needs_review_count: int
    avg_confidence_score: float
