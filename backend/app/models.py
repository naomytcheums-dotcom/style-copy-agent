from datetime import datetime, timezone

from sqlalchemy import DateTime, ForeignKey, Integer, LargeBinary, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Generation(Base):
    __tablename__ = "sc_generations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    target_prompt: Mapped[str] = mapped_column(Text, default="")
    num_images_requested: Mapped[int] = mapped_column(Integer, default=1)
    status: Mapped[str] = mapped_column(String, default="pending")
    error_message: Mapped[str] = mapped_column(Text, default="")

    style_description: Mapped[str] = mapped_column(Text, default="")

    source_image_data: Mapped[bytes | None] = mapped_column(LargeBinary, nullable=True)
    source_mime_type: Mapped[str] = mapped_column(String, default="")

    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))


class GeneratedImage(Base):
    __tablename__ = "sc_generated_images"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    generation_id: Mapped[int] = mapped_column(ForeignKey("sc_generations.id"))
    image_data: Mapped[bytes] = mapped_column(LargeBinary)
    mime_type: Mapped[str] = mapped_column(String, default="image/png")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))
