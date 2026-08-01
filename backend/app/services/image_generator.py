import base64

import httpx

from app.config import settings
from app.services.google_errors import extract_message


class ImageGenerationError(RuntimeError):
    pass


def generate_images(style_description: str, target_prompt: str, num_images: int) -> list[bytes]:
    if not settings.google_api_key:
        raise ImageGenerationError("GOOGLE_API_KEY is not configured.")

    sample_count = max(1, min(4, num_images or 1))
    combined_prompt = f"{style_description} Generate the following image: {target_prompt}"
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.image_model}:predict"
    payload = {
        "instances": [{"prompt": combined_prompt}],
        "parameters": {"sampleCount": sample_count},
    }
    response = httpx.post(url, params={"key": settings.google_api_key}, json=payload, timeout=90)
    if response.is_error:
        raise ImageGenerationError(f"Image generation failed: {extract_message(response)}")
    data = response.json()
    predictions = data.get("predictions", [])
    if not predictions:
        raise ImageGenerationError("Image generation returned no results.")
    return [base64.b64decode(p["bytesBase64Encoded"]) for p in predictions]
