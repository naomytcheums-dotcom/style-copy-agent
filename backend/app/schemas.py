from datetime import datetime

from pydantic import BaseModel, ConfigDict


class GenerationListOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    target_prompt: str
    num_images_requested: int
    status: str
    created_at: datetime


class GenerationDetailOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    target_prompt: str
    num_images_requested: int
    status: str
    error_message: str
    style_description: str
    created_at: datetime
    image_ids: list[int] = []


class ConfigStatusOut(BaseModel):
    google_configured: bool
