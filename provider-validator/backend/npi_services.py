import requests
from typing import Optional, Dict, Any

BASE_URL = "https://npiregistry.cms.hhs.gov/api/"

def fetch_provider_by_npi(npi: str) -> Optional[Dict[str, Any]]:
    """
    Fetches provider details from the CMS NPI Registry API.

    Args:
        npi (str): The 10-digit National Provider Identifier.

    Returns:
        Optional[Dict[str, Any]]: The provider record if found, else None.
    """
    params = {
        "number": npi,
        "version": "2.1"
    }

    try:
        response = requests.get(BASE_URL, params=params, timeout=10)
        response.raise_for_status()

        data = response.json()

        if data.get("result_count", 0) == 0:
            return None

        return data["results"][0]
    except requests.RequestException as e:
        print(f"Error fetching NPI data: {e}")
        raise
