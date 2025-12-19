import sys
import os

# Add the parent directory to the Python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

try:
    from backend.services.npi_service import fetch_provider_by_npi
except ImportError as e:
    print(f"Import error: {e}")
    fetch_provider_by_npi = None  # Handle the case where the import fails
from backend.utils.normalizers import normalize_phone, extract_primary_address

class DataValidationAgent:

    def validate_with_npi(self, provider):
        npi_data = fetch_provider_by_npi(provider["npi"])

        if not npi_data:
            return {"npi_match": False}

        address = extract_primary_address(npi_data.get("addresses", []))

        return {
            "npi_match": True,
            "validated_phone": normalize_phone(address.get("phone")),
            "validated_address": address,
            "source": "NPI Registry"
        }
