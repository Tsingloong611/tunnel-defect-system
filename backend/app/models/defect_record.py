from sqlalchemy import Column, Integer, String, Float, ForeignKey, ARRAY, DateTime
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.sql import func
from backend.app.utils.db import Base

class DefectRecord(Base):
    __tablename__ = "defect_records"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    image_path = Column(String, nullable=False)
    vision_result = Column(JSONB, nullable=True)
    rag_result = Column(JSONB, nullable=True)
    final_result = Column(String, nullable=True)
    settings = Column(JSONB, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    processing_time = Column(Float, nullable=True)
    tags = Column(ARRAY(String), nullable=True)