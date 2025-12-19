class ScoringEngine:
    """
    Rules:
    - NPI Match: +40
    - Google Maps ROOFTOP: +40, APPROXIMATE: +20
    - Website Match: +20
    - Penalties for missing critical info.
    """

    def calculate_score(self, evidence: dict, input_data: dict, validated_data: dict):
        score = 0
        reasons = []

        # 1. NPI Check
        npi_ev = evidence.get("npi_registry", {})
        if npi_ev.get("found"):
            score += 40
        else:
            reasons.append("NPI not found in registry")

        # 2. Google Maps Check
        maps_ev = evidence.get("google_maps", {})
        if maps_ev.get("match_type") == "ROOFTOP":
            score += 40
        elif maps_ev.get("match_type") == "APPROXIMATE":
            score += 20
            reasons.append("Address match is only approximate")
        else:
            reasons.append("Address not found on Maps")

        # 3. Website Check
        web_ev = evidence.get("website_scrape", {})
        if web_ev.get("found"):
            score += 20
        
        # 4. Data Completeness Checks (Penalty vs Bonus)
        # If validated specialty is missing
        if not validated_data.get("specialty") or validated_data.get("specialty") == "Unknown":
            score -= 10
            reasons.append("Specialty missing after validation")

        # Cap score
        score = max(0, min(100, score))

        # Determine Level
        if score >= 80:
            level = "HIGH"
        elif score >= 50:
            level = "MEDIUM"
        else:
            level = "LOW"

        return score, level, reasons
