import requests

BASE_URL = "https://npiregistry.cms.hhs.gov/api/"

def fetch_provider_by_npi(npi: str):
    params = {
        "number": npi,
        "version": "2.1"
    }

    response = requests.get(BASE_URL, params=params, timeout=10)
    response.raise_for_status()

    data = response.json()

    if data.get("result_count", 0) == 0:
        return None

    return data["results"][0]
