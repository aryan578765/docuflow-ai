"""Currency conversion utilities — converts amounts to INR."""

import re
import math

EXCHANGE_RATES: dict[str, float] = {
    "USD": 83, "$": 83,
    "EUR": 90, "€": 90,
    "GBP": 105, "£": 105,
    "AED": 23,
    "JPY": 0.56, "¥": 0.56,
    "CAD": 61,
    "AUD": 54,
    "SGD": 62,
    "CHF": 94,
    "INR": 1, "₹": 1,
}


def convert_to_inr(amount: float, currency: str) -> float:
    """Convert amount from given currency to INR."""
    rate = EXCHANGE_RATES.get(currency.upper(), 1)
    return round(amount * rate * 100) / 100


def parse_localized_number(value: str) -> float:
    """Parse a localized number string (handles comma/dot separators)."""
    if not value or value.strip() == "":
        return 0.0

    s = value.strip()
    # Remove currency symbols and whitespace
    s = re.sub(r"[₹$€£¥\s]", "", s)
    s = re.sub(r"\b(USD|EUR|GBP|AED|JPY|INR)\b", "", s, flags=re.IGNORECASE).strip()

    last_comma = s.rfind(",")
    last_dot = s.rfind(".")

    if last_comma > last_dot:
        s = s.replace(".", "")
        s = s.replace(",", ".")
    else:
        s = s.replace(",", "")

    try:
        parsed = float(s)
        return 0.0 if math.isnan(parsed) else parsed
    except (ValueError, TypeError):
        return 0.0


def parse_and_convert_to_inr(value, detected_currency: str | None = None) -> float:
    """Detect currency from string value and convert to INR."""
    if value is None:
        return 0.0

    s = str(value).strip()
    if not s:
        return 0.0

    rate = 1.0
    if detected_currency:
        curr = detected_currency.strip().upper()
        rate = EXCHANGE_RATES.get(curr, 1.0)
    else:
        for key, r in EXCHANGE_RATES.items():
            if key in s:
                rate = r
                break

    numeric_value = parse_localized_number(s)
    if numeric_value == 0.0:
        return 0.0

    return round(numeric_value * rate * 100) / 100
