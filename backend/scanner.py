import base64
from difflib import get_close_matches
from io import BytesIO
import json
import os
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


from PIL import Image, ImageOps, UnidentifiedImageError




MAX_PHOTO_BYTES = 5 * 1024 * 1024
MAX_SUGGESTIONS = 20
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
VISION_MODEL = "openrouter/free"
ALIASES = {
    "egg": "eggs",
    "all purpose flour": "all-purpose flour",
    "scallion": "green onions",
    "scallions": "green onions",
    "spring onions": "green onions",
    "garbanzo beans": "chickpeas",
    "capsicum": "bell pepper",
}




class VisionUnavailable(Exception):
    pass




def vision_error(code):
    if code == 429:
        return VisionUnavailable("OpenRouter is rate-limiting scans. Try again shortly or use manual entry.")
    if code in (401, 403):
        return VisionUnavailable("OpenRouter did not authorize the scan. Check the backend API key or use manual entry.")
    return VisionUnavailable("OpenRouter could not run the scan. Try again or use manual entry.")




def read_photo(upload):
    original = upload.stream.read(MAX_PHOTO_BYTES + 1)
    if not original or len(original) > MAX_PHOTO_BYTES:
        raise ValueError("Choose one photo up to 5 MB")


    try:
        with Image.open(BytesIO(original), formats=("JPEG", "PNG", "WEBP")) as photo:
            if getattr(photo, "is_animated", False):
                raise ValueError("Choose a still photo")
            photo.load()
            photo = ImageOps.exif_transpose(photo).convert("RGB")
            photo.thumbnail((1536, 1536))
            output = BytesIO()
            photo.save(output, format="JPEG", quality=82)
            return output.getvalue()
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError):
        raise ValueError("Choose a valid JPEG, PNG, or WebP photo") from None




def ask_vision(key, image_url):
    body = {
        "model": VISION_MODEL,
        "messages": [{"role": "user", "content": [
            {"type": "text", "text": (
                'Return only JSON like {"ingredients":["chicken","milk"]}. '
                'List at most 20 distinct visible food ingredients using short, general names. '
                'Use an empty array when no ingredients are visible. Do not estimate quantities '
