from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models import GeneratedImage, Generation
from app.services.image_generator import ImageGenerationError, generate_images
from app.services.style_describer import StyleDescribeError, describe_style


def _short_error(exc: Exception) -> str:
    return str(exc).split("\n")[0][:200]


def run_generation(generation_id: int) -> None:
    db: Session = SessionLocal()
    try:
        generation = db.get(Generation, generation_id)
        if not generation or not generation.source_image_data:
            return

        try:
            style_description = describe_style(generation.source_image_data, generation.source_mime_type)
        except StyleDescribeError as exc:
            generation.status = "failed"
            generation.error_message = _short_error(exc)
            db.commit()
            return

        generation.style_description = style_description

        try:
            images = generate_images(style_description, generation.target_prompt, generation.num_images_requested)
        except ImageGenerationError as exc:
            generation.status = "failed"
            generation.error_message = _short_error(exc)
            db.commit()
            return

        for image_bytes in images:
            db.add(GeneratedImage(generation_id=generation.id, image_data=image_bytes, mime_type="image/png"))

        generation.status = "completed"
        db.commit()
    finally:
        db.close()
