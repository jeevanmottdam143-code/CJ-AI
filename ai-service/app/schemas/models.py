from typing import Any, Dict, List, Literal
from pydantic import BaseModel, Field


class Message(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(max_length=8000)


class ChatIn(BaseModel):
    messages: List[Message] = Field(min_length=1, max_length=40)


class TaskIn(BaseModel):
    """One flexible input used by all one-shot AI tools."""
    text: str = Field(default="", max_length=20000)
    question: str = Field(default="", max_length=2000)
    language: str = Field(default="English", max_length=40)
    topic: str = Field(default="", max_length=500)
    count: int = 5
    role: str = Field(default="", max_length=120)
    level: str = Field(default="", max_length=40)
    goal: str = Field(default="", max_length=300)
    skills: str = Field(default="", max_length=1000)
    data: Dict[str, Any] = {}
