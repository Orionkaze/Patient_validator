def normalize_phone(phone: str):
    if not phone:
        return None
    return ''.join(filter(str.isdigit, phone))

def extract_primary_address(addresses: list):
    for addr in addresses:
        if addr.get("address_purpose") == "LOCATION":
            return {
                "address_1": addr.get("address_1"),
                "city": addr.get("city"),
                "state": addr.get("state"),
                "postal_code": addr.get("postal_code"),
                "phone": addr.get("telephone_number")
            }
    return None
