from fastapi import APIRouter, HTTPException

from app.schemas.models import ChatIn, TaskIn
from app.services import ollama_client as ai
from app.services.prompts import SYSTEM

router = APIRouter()


async def run(instruction: str, **kwargs) -> dict:
    messages = [{"role": "system", "content": SYSTEM}, {"role": "user", "content": instruction}]
    return {"result": await ai.chat(messages, **kwargs)}


def require(value: str, what: str) -> str:
    if not value.strip():
        raise HTTPException(400, f"Please provide {what}")
    return value


@router.post("/chat")
async def chat(body: ChatIn):
    messages = [{"role": "system", "content": SYSTEM}] + [m.model_dump() for m in body.messages[-10:]]
    return {"result": await ai.chat(messages)}


@router.post("/summarize")
async def summarize(b: TaskIn):
    return await run(f"Summarize the text below in a short paragraph, then list 3-5 key points.\n\n{require(b.text, 'text')}")


@router.post("/translate")
async def translate(b: TaskIn):
    return await run(
        f"Translate the text below into {b.language}. Reply with the translation only.\n\n{require(b.text, 'text')}",
        temperature=0.2,
    )


@router.post("/generate")
async def generate(b: TaskIn):
    kind = b.topic or "piece of writing"
    return await run(f"Write a {kind}. Instructions: {require(b.text, 'instructions')}")


@router.post("/document-qa")
async def document_qa(b: TaskIn):
    require(b.text, "a document")
    require(b.question, "a question")
    return await run(
        "Answer the question using ONLY the document below. "
        "If the answer is not in the document, say you could not find it.\n\n"
        f"DOCUMENT:\n{b.text}\n\nQUESTION: {b.question}",
        temperature=0.2,
    )


@router.post("/quiz")
async def quiz(b: TaskIn):
    n = max(1, min(b.count, 10))
    subject = require(b.topic or b.text, "a topic")[:6000]
    prompt = (
        f"Create {n} multiple-choice questions about:\n{subject}\n\n"
        'Return ONLY JSON in this shape: {"questions":[{"question":"...","options":["A","B","C","D"],'
        '"answer":0,"explanation":"..."}]}. "answer" is the index (0-3) of the correct option.'
    )
    raw = await ai.chat(
        [{"role": "system", "content": SYSTEM}, {"role": "user", "content": prompt}], json_mode=True, temperature=0.3
    )
    data = ai.parse_json(raw)
    questions = [
        q for q in data.get("questions", [])
        if isinstance(q, dict)
        and isinstance(q.get("options"), list) and len(q["options"]) == 4
        and isinstance(q.get("answer"), int) and 0 <= q["answer"] < 4
        and isinstance(q.get("question"), str)
    ]
    if not questions:
        raise HTTPException(502, "The AI returned an invalid quiz. Please try again.")
    return {"questions": questions}


@router.post("/resume-tips")
async def resume_tips(b: TaskIn):
    target = f" for a {b.role} role" if b.role else ""
    return await run(
        f"Review this resume{target}. Give: 1) three strengths, 2) three specific improvements, "
        f"3) a rewritten professional summary (3 sentences).\n\n{require(b.text, 'resume text')}"
    )


@router.post("/interview")
async def interview(b: TaskIn):
    level = b.level or "fresher"
    return await run(
        f"Prepare me for a {require(b.role, 'a role')} interview at {level} level. Give 8 likely questions "
        "(mix of technical and behavioural), each with a short tip on how to answer."
    )


@router.post("/recommend")
async def recommend(b: TaskIn):
    return await run(
        f"My current skills: {require(b.skills, 'your skills')}. My goal: {b.goal or 'become a better developer'}. "
        "Suggest the 6 most valuable skills to learn next, in order, each with one line on why and one free resource type."
    )


@router.post("/insights")
async def insights(b: TaskIn):
    if not b.data:
        raise HTTPException(400, "Please provide spending data")
    return await run(
        f"Here is a person's monthly money summary as JSON: {b.data}\n"
        "Give 4 short, practical insights or tips about their spending. Do not give legal or investment advice."
    )


@router.post("/code")
async def code(b: TaskIn):
    code_block = f"\n\nCODE:\n{b.text}" if b.text.strip() else ""
    return await run(f"You are a senior developer mentoring a beginner. Help with this: {require(b.question, 'a question')}{code_block}")
