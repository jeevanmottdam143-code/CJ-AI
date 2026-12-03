import httpx
from fastapi import Depends, FastAPI, Header, HTTPException

from app.core.config import AI_SERVICE_KEY, OLLAMA_MODEL, OLLAMA_URL
from app.routers import tasks


def check_key(x_api_key: str = Header(default="")):
    # Only enforced when AI_SERVICE_KEY is set
    if AI_SERVICE_KEY and x_api_key != AI_SERVICE_KEY:
        raise HTTPException(401, "Invalid API key")


app = FastAPI(title="CJ AI Service", version="1.0.0")


@app.get("/health")
async def health():
    ollama = "offline"
    try:
        async with httpx.AsyncClient(timeout=3) as client:
            r = await client.get(f"{OLLAMA_URL}/api/tags")
            ollama = "online" if r.status_code == 200 else "error"
    except httpx.HTTPError:
        pass
    return {"status": "ok", "ollama": ollama, "model": OLLAMA_MODEL}


app.include_router(tasks.router, dependencies=[Depends(check_key)])
