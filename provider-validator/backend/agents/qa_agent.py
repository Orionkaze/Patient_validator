import os
import json
from openai import OpenAI
from dotenv import load_dotenv

# Load env from parent directory or current
load_dotenv()

class QAAgent:
    """
    Decides validation status based on AI evaluation of the evidence.
    """

    def __init__(self):
        self.client = None
        api_key = os.getenv("OPENAI_API_KEY")
        if api_key:
            self.client = OpenAI(api_key=api_key)

    def evaluate(self, confidence_score, reasons, evidence):
        """
        Returns: 'VERIFIED', 'NEEDS_REVIEW', or 'REJECTED'
        """
        # Fallback to rules if no Key or Client fails
        if not self.client:
            return self._rule_based_evaluate(confidence_score, reasons)

        try:
            prompt = f"""
            You are an expert Data QA Analyst. Review the validation evidence for a healthcare provider.
            
            Input Data:
            - Calculated Score: {confidence_score}/100
            - Flagged Reasons: {reasons}
            - Raw Evidence: {json.dumps(evidence)}
            
            Task:
            1. Determine if the provider is LEGITIMATE (VERIFIED) or SUSPICIOUS (NEEDS_REVIEW).
            2. Provide a short reasoning sentence.
            3. Strict Rules:
               - If NPI is missing or invalid -> NEEDS_REVIEW
               - If Address is not found -> NEEDS_REVIEW
               - If Score < 70 -> NEEDS_REVIEW
            
            Output JSON only:
            {{
                "status": "VERIFIED" | "NEEDS_REVIEW",
                "reasoning": "string explanation"
            }}
            """
            
            response = self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "You are a helpful JSON-speaking QA assistant."},
                    {"role": "user", "content": prompt}
                ],
                response_format={"type": "json_object"},
                temperature=0.1
            )
            
            result = json.loads(response.choices[0].message.content)
            
            # Store reasoning in the reasons list for frontend display
            if result.get("reasoning"):
                reasons.append(f"AI: {result['reasoning']}")
                
            return result.get("status", "NEEDS_REVIEW")

        except Exception as e:
            print(f"AI Error: {e}")
            reasons.append(f"AI Error: {str(e)}")
            return self._rule_based_evaluate(confidence_score, reasons)

    def _rule_based_evaluate(self, confidence_score, reasons):
        # Auto-reject criteria (none for this demo, usually fraud checks)
        
        # Needs Review Criteria
        # 1. Low confidence
        if confidence_score < 70:
            return "NEEDS_REVIEW"
        
        # 2. Specific flagging reasons
        critical_flags = [
            "NPI not found in registry",
            "Address match is only approximate"
        ]
        for reason in reasons:
            if reason in critical_flags:
                return "NEEDS_REVIEW"

        # Otherwise
        return "VERIFIED"
