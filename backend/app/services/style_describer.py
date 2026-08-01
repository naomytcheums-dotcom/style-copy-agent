import base64

import httpx

from app.config import settings
from app.services.google_errors import extract_message

DESCRIBE_PROMPT = (
    "Describe the visual style of this image. Do not include any character names or IP "
    "in the description. Include names of any famous artists associated with this style "
    "if known."
)


class StyleDescribeError(RuntimeError):
    pass


def describe_style(image_bytes: bytes, mime_type: str) -> str:
    if not settings.google_api_key:
        raise StyleDescribeError("GOOGLE_API_KEY is not configured.")

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.vision_model}:generateContent"
    b64 = base64.b64encode(image_bytes).decode()
    payload = {
        "contents": [
            {
                "parts": [
                    {"inline_data": {"mime_type": mime_type, "data": b64}},
                    {"text": DESCRIBE_PROMPT},
                ]
            }
        ]
    }
    response = httpx.post(url, params={"key": settings.google_api_key}, json=payload, timeout=30)
    if response.is_error:
        raise StyleDescribeError(f"Style description failed: {extract_message(response)}")
    data = response.json()
    try:
        return data["candidates"][0]["content"]["parts"][0]["text"]
    except (KeyError, IndexError) as exc:
        raise StyleDescribeError("Style description returned an unexpected response.") from exc
