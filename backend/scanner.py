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
            if photo.width * photo.height > 25000000 or getattr(photo, "is_animated", False):
                raise ValueError("Choose a still photo under 25 megapixels")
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
                'or infer a cut of meat you cannot see.'
            )},
            {"type": "image_url", "image_url": {"url": image_url}},
        ]}],
        "max_tokens": 512,
    }
    request = Request(OPENROUTER_URL, json.dumps(body).encode(), {
        "Content-Type": "application/json", "Authorization": f"Bearer {key}",
    })
    with urlopen(request, timeout=30) as response:
        result = json.load(response)
    if result.get("error"):
        raise vision_error(result["error"].get("code"))

    choice = result["choices"][0]
    if choice.get("error"):
        raise vision_error(choice["error"].get("code"))
    content = choice["message"]["content"].strip()
    # Some models wrap their JSON in a code fence or a short explanation.
    start = content.find("{")
    if start >= 0:
        payload, _ = json.JSONDecoder().raw_decode(content[start:])
        names = payload["ingredients"]
    else:
        names = json.loads(content)
    if not isinstance(names, list) or any(not isinstance(name, str) for name in names):
        raise ValueError("Expected an ingredient list")

    clean_names = []
    for name in names:
        name = " ".join(name.lower().split())
        if 1 <= len(name) <= 80 and name not in clean_names:
            clean_names.append(name)
    return clean_names[:MAX_SUGGESTIONS]


def detect_ingredients(photo):
    key = os.getenv("OPENROUTER_API_KEY", "").strip()
    if not key:
        raise VisionUnavailable("The backend has no OpenRouter key configured. You can still use manual entry.")

    image_url = "data:image/jpeg;base64," + base64.b64encode(photo).decode("ascii")
    try:
        return ask_vision(key, image_url)
    except HTTPError as error:
        raise vision_error(error.code) from None
    except TimeoutError:
        raise VisionUnavailable("OpenRouter took too long to respond. Try again or use manual entry.") from None
    except (URLError, OSError):
        raise VisionUnavailable("Could not reach OpenRouter. Try again or use manual entry.") from None
    except (ValueError, TypeError, KeyError, IndexError, AttributeError):
        raise VisionUnavailable("OpenRouter returned a response the scanner could not read. Try again or use manual entry.") from None


def catalog_suggestions(names, catalog):
    by_name = {item["name"].lower(): item for item in catalog}
    suggestions = []
    for name in names:
        match = by_name.get(name) or by_name.get(ALIASES.get(name))
        close = [candidate for candidate in by_name if name in candidate][:5]
        if len(close) < 5:
            for candidate in get_close_matches(name, by_name, n=5, cutoff=0.68):
                if candidate not in close:
                    close.append(candidate)
        options = [by_name[candidate] for candidate in close[:5]]
        if match and match not in options:
            options.insert(0, match)
        suggestions.append({"detected_name": name, "selected": match, "options": options})
    return suggestions
