import random
import time
from npi_services import fetch_provider_by_npi

class ValidationAgent:
    """
    Simulates validation against external APIs:
    1. CMS NPI Registry (Real)
    2. Google Maps API (Mock)
    3. Website Scraper (Mock)
    """

    def validate_provider(self, provider_data: dict):
        """
        Orchestrates the validation tools.
        """
        # Simulate API latency for "Agentic" feel
        # time.sleep(0.1) 

        npi_result = self._check_npi_registry(provider_data.get('npi'), provider_data.get('full_name'))
        maps_result = self._check_google_maps(provider_data.get('address'))
        web_result = self._scrape_website(provider_data.get('full_name'), provider_data.get('specialty'))

        # Normalize data based on "best" source (Mock logic: Maps > NPI > Input)
        validated_data = {
            "full_name": npi_result.get("name_match") or provider_data.get('full_name') or "Unknown Provider",
            "address": maps_result.get("formatted_address") or provider_data.get('address') or "Unknown Address",
            "phone": maps_result.get("formatted_phone") or provider_data.get('phone') or "N/A", # Prefer maps phone
            "specialty": provider_data.get('specialty') or web_result.get("specialty_found") or "Unknown"
        }

        evidence = {
            "npi_registry": npi_result,
            "google_maps": maps_result,
            "website_scrape": web_result
        }

        return validated_data, evidence

    def _check_npi_registry(self, npi, name):
        if not npi or len(str(npi)) != 10:
             return {"found": False, "status": "INVALID_FORMAT", "source": "VALIDATION_AGENT"}
        
        try:
            data = fetch_provider_by_npi(npi)
            if not data:
                return {"found": False, "status": "NOT_FOUND", "source": "REAL_API"}

            # Extract basic info
            basic = data.get("basic", {})
            first_name = basic.get("first_name", "")
            last_name = basic.get("last_name", "")
            found_name = f"{first_name} {last_name}".strip()

            # Check for name match (simple containment check)
            name_match = False
            if name and (name.lower() in found_name.lower() or found_name.lower() in name.lower()):
                name_match = True

            return {
                "found": True,
                "active": basic.get("status") == "A",
                "name_match": found_name,
                "last_updated": basic.get("last_updated"),
                "source": "REAL_API",
                "data": data # Store full data if needed
            }

        except Exception as e:
            print(f"NPI API Error: {e}")
            return {"found": False, "status": "API_ERROR", "error": str(e), "source": "REAL_API"}


    def _check_google_maps(self, address):
        import os
        import requests
        
        if not address:
             return {
                 "found": False,
                 "match_type": "NOT_FOUND",
                 "formatted_address": None,
                 "formatted_phone": None,
                 "source": "MISSING_INPUT"
             }

        api_key = os.getenv("GOOGLE_MAPS_API_KEY")
        
        # 1. REAL API PATH
        if api_key and api_key != "your_key_here":
            try:
                base_url = "https://maps.googleapis.com/maps/api/geocode/json"
                params = {
                    "address": address,
                    "key": api_key
                }
                response = requests.get(base_url, params=params, timeout=5)
                data = response.json()
                
                if data['status'] == 'OK' and len(data['results']) > 0:
                    result = data['results'][0]
                    location_type = result.get("geometry", {}).get("location_type", "APPROXIMATE")
                    formatted_address = result.get("formatted_address")
                    
                    # Logic: ROOFTOP = High confidence
                    match_type = "ROOFTOP" if location_type == "ROOFTOP" else "APPROXIMATE"
                    
                    return {
                        "found": True,
                        "match_type": match_type,
                        "formatted_address": formatted_address,
                        "formatted_phone": None, # Geocoding doesn't return phone, Places API does. Keeping simple.
                        "source": "REAL_API"
                    }
            except Exception as e:
                print(f"Maps API Error: {e}")
                # Fallthrough to mock
        
        # 2. MOCK PATH (Fallback)
        # Mock Logic: PO BOX is "Partial", real address is "Verified"
        if "PO BOX" in address.upper():
             return {
                 "found": True,
                 "match_type": "APPROXIMATE",
                 "formatted_address": address,
                 "formatted_phone": None,
                 "source": "MOCK"
             }
        
        # Simulate address normalization
        normalized = address.title().replace("St.", "Street").replace("Rd.", "Road")
        return {
            "found": True,
            "match_type": "ROOFTOP",
            "formatted_address": normalized,
            "formatted_phone": "555-0199",
            "source": "MOCK"
        }

    def _scrape_website(self, name, specialty):
        # Mock Logic
        if not name:
             return {"found": False, "url": None, "specialty_found": None}
             
        return {
            "found": True,
            "url": f"https://www.example.com/{name.replace(' ', '').lower()}",
            "specialty_found": specialty
        }
