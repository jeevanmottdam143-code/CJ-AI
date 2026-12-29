import json
import re

import httpx
from fastapi import HTTPException

from app.core.config import OLLAMA_MODEL, OLLAMA_URL


async def chat(messages, json_mode: bool = False, temperature: float = 0.4) -> str:
    """Send messages to the local Ollama server and return the reply text."""
    payload = {
        "model": OLLAMA_MODEL,
        "messages": messages,
        "stream": False,
        "options": {"temperature": temperature},
    }
    if json_mode:
        payload["format"] = "json"
    try:
        async with httpx.AsyncClient(timeout=120) as client:
            r = await client.post(f"{OLLAMA_URL}/api/chat", json=payload)
    except httpx.HTTPError:
        raise HTTPException(503, "Cannot reach Ollama. Start it, then try again.")
    if r.status_code == 404:
        raise HTTPException(503, f"Model '{OLLAMA_MODEL}' is not installed. Run: ollama pull {OLLAMA_MODEL}")
    if r.status_code != 200:
        raise HTTPException(502, "Ollama returned an error")
    return r.json()["message"]["content"].strip()


def parse_json(text: str) -> dict:
    """Parse JSON from a model reply, even if it added extra words around it."""
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", text, re.S)
        if match:
            try:
                return json.loads(match.group(0))
            except json.JSONDecodeError:
                pass
    return {}
