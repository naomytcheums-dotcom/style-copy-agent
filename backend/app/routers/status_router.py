from fastapi import APIRouter

from app.config import settings
from app.schemas import ConfigStatusOut

router = APIRouter(prefix="/api", tags=["status"])


@router.get("/config-status", response_model=ConfigStatusOut)
def config_status():
    return ConfigStatusOut(google_configured=bool(settings.google_api_key))
