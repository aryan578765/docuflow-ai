"""AI document extraction endpoint — replaces the Supabase edge function."""

import base64
import json
import re
import httpx
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from config import GEMINI_API_KEY
from currency import convert_to_inr, EXCHANGE_RATES
from routers.auth import get_current_user

router = APIRouter(prefix="/api", tags=["extraction"])


class ExtractionRequest(BaseModel):
    documentId: str
    fileUrl: str
    docType: str  # 'invoice' or 'contract'


def extract_json_from_response(response: str) -> dict:
    """Parse JSON from an AI response that may contain markdown fences."""
    cleaned = re.sub(r"```json\s*", "", response, flags=re.IGNORECASE)
    cleaned = re.sub(r"```\s*", "", cleaned).strip()

    # Find outermost JSON object/array
    json_start = -1
    for i, ch in enumerate(cleaned):
        if ch in ("{", "["):
            json_start = i
            break

    if json_start == -1:
        raise ValueError("No JSON object found in AI response")

    bracket_char = "]" if cleaned[json_start] == "[" else "}"
    json_end = cleaned.rfind(bracket_char)
    if json_end == -1:
        raise ValueError("No closing bracket found in AI response")

    cleaned = cleaned[json_start: json_end + 1]

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        # Try fixing common issues
        cleaned = re.sub(r",\s*}", "}", cleaned)
        cleaned = re.sub(r",\s*]", "]", cleaned)
        cleaned = re.sub(r"[\x00-\x1f\x7f]", "", cleaned)
        return json.loads(cleaned)


INVOICE_PROMPT = """You are a document data extraction AI. Extract the following from this invoice/bill/receipt document.

CRITICAL CURRENCY RULES:
- Identify the currency used in the document (USD, EUR, GBP, AED, INR, etc.)
- Return the "detected_currency" field with the ISO currency code
- Return all monetary amounts as RAW NUMBERS in their ORIGINAL currency (do NOT convert)

Return ONLY a valid JSON object with these exact fields (no markdown, no explanation, no extra text):
{
  "invoice_number": "string",
  "invoice_date": "YYYY-MM-DD",
  "due_date": "YYYY-MM-DD",
  "total_amount": number,
  "tax_amount": number,
  "detected_currency": "USD",
  "summary_text": "brief summary"
}"""

CONTRACT_PROMPT = """You are a document data extraction AI. Extract the following from this contract document.

Return ONLY a valid JSON object with these exact fields (no markdown, no explanation, no extra text):
{
  "parties": "string listing all parties",
  "start_date": "YYYY-MM-DD",
  "end_date": "YYYY-MM-DD",
  "payment_terms": "string describing payment terms",
  "detected_currency": "INR",
  "summary_text": "brief summary"
}"""


@router.post("/extract-document")
async def extract_document(body: ExtractionRequest, user: dict = Depends(get_current_user)):
    sb = user["client"]

    if not GEMINI_API_KEY or GEMINI_API_KEY == "your_gemini_api_key_here":
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY not configured")

    if not body.documentId or not body.fileUrl or not body.docType:
        raise HTTPException(status_code=400, detail="Missing required fields")

    # Download file from Supabase storage using authenticated client
    try:
        file_data = sb.storage.from_("documents").download(body.fileUrl)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to download file: {str(e)}")

    if not file_data:
        raise HTTPException(status_code=400, detail="No data returned from storage")

    # Base64 encode the file
    b64_data = base64.b64encode(file_data).decode("utf-8")

    # Detect content type from extension
    ext = body.fileUrl.rsplit(".", 1)[-1].lower() if "." in body.fileUrl else "pdf"
    content_type_map = {
        "pdf": "application/pdf",
        "png": "image/png",
        "jpg": "image/jpeg",
        "jpeg": "image/jpeg",
        "webp": "image/webp",
    }
    content_type = content_type_map.get(ext, "application/pdf")

    prompt = INVOICE_PROMPT if body.docType == "invoice" else CONTRACT_PROMPT

    # Call Gemini API
    gemini_url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={GEMINI_API_KEY}"

    async with httpx.AsyncClient(timeout=60.0) as client:
        gemini_response = await client.post(
            gemini_url,
            json={
                "contents": [{
                    "parts": [
                        {"text": prompt},
                        {"inline_data": {"mime_type": content_type, "data": b64_data}},
                    ],
                }],
                "generationConfig": {
                    "temperature": 0.1,
                    "maxOutputTokens": 4096,
                    "responseMimeType": "application/json",
                },
            },
        )

    if gemini_response.status_code != 200:
        raise HTTPException(
            status_code=500,
            detail=f"Gemini API error: {gemini_response.status_code} - {gemini_response.text}",
        )

    gemini_data = gemini_response.json()
    raw_text = ""
    try:
        raw_text = gemini_data["candidates"][0]["content"]["parts"][0]["text"]
    except (KeyError, IndexError):
        raise HTTPException(status_code=500, detail="Unexpected Gemini response format")

    print(f"Gemini raw response: {raw_text[:500]}")

    try:
        extracted = extract_json_from_response(raw_text)
    except (json.JSONDecodeError, ValueError) as e:
        print(f"JSON parse failed. Raw text: {raw_text}")
        raise HTTPException(status_code=500, detail=f"Failed to parse AI response as JSON: {str(e)}")

    # Convert monetary amounts to INR
    detected_currency = extracted.get("detected_currency", "INR")

    if body.docType == "invoice":
        if extracted.get("total_amount") is not None:
            extracted["total_amount_original"] = extracted["total_amount"]
            extracted["total_amount"] = convert_to_inr(
                float(extracted["total_amount"]), detected_currency
            )
        if extracted.get("tax_amount") is not None:
            extracted["tax_amount_original"] = extracted["tax_amount"]
            extracted["tax_amount"] = convert_to_inr(
                float(extracted["tax_amount"]), detected_currency
            )

    if detected_currency.upper() != "INR":
        rate = EXCHANGE_RATES.get(detected_currency.upper(), 1)
        extracted["summary_text"] = (
            f"[Converted from {detected_currency} to INR @ 1 {detected_currency} = ₹{rate}] "
            + (extracted.get("summary_text") or "")
        )

    return {"success": True, "data": extracted}
