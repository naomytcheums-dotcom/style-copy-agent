from fastapi import APIRouter, BackgroundTasks, Depends, Form, HTTPException, Response, UploadFile
from sqlalchemy.orm import Session

from app.auth import require_site_password
from app.database import get_db
from app.models import GeneratedImage, Generation
from app.schemas import GenerationDetailOut, GenerationListOut
from app.services.pipeline import run_generation

router = APIRouter(prefix="/api/generations", tags=["generations"], dependencies=[Depends(require_site_password)])


@router.post("", response_model=GenerationListOut)
async def create_generation(
    background_tasks: BackgroundTasks,
    source_image: UploadFile,
    target_prompt: str = Form(...),
    num_images: int = Form(1),
    db: Session = Depends(get_db),
):
    if not target_prompt.strip():
        raise HTTPException(400, "Target prompt is required.")

    image_bytes = await source_image.read()
    if not image_bytes:
        raise HTTPException(400, "Source image is empty.")

    generation = Generation(
        target_prompt=target_prompt,
        num_images_requested=max(1, min(4, num_images)),
        status="pending",
        source_image_data=image_bytes,
        source_mime_type=source_image.content_type or "image/jpeg",
    )
    db.add(generation)
    db.commit()
    db.refresh(generation)

    background_tasks.add_task(run_generation, generation.id)

    return generation


@router.get("", response_model=list[GenerationListOut])
def list_generations(db: Session = Depends(get_db)):
    return db.query(Generation).order_by(Generation.created_at.desc()).all()


@router.get("/{generation_id}", response_model=GenerationDetailOut)
def get_generation(generation_id: int, db: Session = Depends(get_db)):
    generation = db.get(Generation, generation_id)
    if not generation:
        raise HTTPException(404, "Generation not found.")
    image_ids = [
        row.id for row in db.query(GeneratedImage.id).filter(GeneratedImage.generation_id == generation_id).all()
    ]
    out = GenerationDetailOut.model_validate(generation)
    out.image_ids = image_ids
    return out


@router.delete("/{generation_id}")
def delete_generation(generation_id: int, db: Session = Depends(get_db)):
    generation = db.get(Generation, generation_id)
    if not generation:
        raise HTTPException(404, "Generation not found.")
    db.query(GeneratedImage).filter(GeneratedImage.generation_id == generation_id).delete()
    db.delete(generation)
    db.commit()
    return {"ok": True}


@router.get("/{generation_id}/source-image")
def get_source_image(generation_id: int, db: Session = Depends(get_db)):
    generation = db.get(Generation, generation_id)
    if not generation or not generation.source_image_data:
        raise HTTPException(404, "Source image not found.")
    return Response(content=generation.source_image_data, media_type=generation.source_mime_type)


@router.get("/{generation_id}/images/{image_id}")
def get_generated_image(generation_id: int, image_id: int, db: Session = Depends(get_db)):
    image = (
        db.query(GeneratedImage)
        .filter(GeneratedImage.id == image_id, GeneratedImage.generation_id == generation_id)
        .first()
    )
    if not image:
        raise HTTPException(404, "Image not found.")
    return Response(content=image.image_data, media_type=image.mime_type)
