# backend/app/api/history.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from pydantic import BaseModel
import os

from backend.app.utils.db import get_db_session
from backend.app.utils.security import get_current_active_user
from backend.app.services.history_service import history_service

router = APIRouter()


class HistoryRecord(BaseModel):
    id: int
    image_path: str
    final_result: Optional[str]
    created_at: str
    processing_time: Optional[float]
    tags: Optional[List[str]]

    class Config:
        orm_mode = True


class HistoryDetail(HistoryRecord):
    vision_result: Optional[dict]
    rag_result: Optional[dict]
    settings: Optional[dict]

class TagStat(BaseModel):
    tag: str
    count: int

class HistoryStatsResponse(BaseModel):
    total_records: int
    today_records: int
    week_records: int
    average_processing_time: float
    last_processing_time: Optional[float]
    top_tags: List[TagStat]

@router.get("/", response_model=List[HistoryRecord])
async def get_history(
        skip: int = 0,
        limit: int = 10,
        current_user: dict = Depends(get_current_active_user),
        session: AsyncSession = Depends(get_db_session)
):
    """获取历史记录列表"""
    records = await history_service.get_user_history(
        session=session,
        user_id=current_user.get("id"),
        skip=skip,
        limit=limit
    )

    # 转换记录为响应模型
    result = []
    for record in records:
        # 确保image_path是相对路径，用于前端显示
        image_filename = os.path.basename(record.image_path)

        result.append({
            "id": record.id,
            "image_path": f"/api/images/{image_filename}",  # 转换为API路径
            "final_result": record.final_result,
            "created_at": record.created_at.isoformat(),
            "processing_time": record.processing_time,
            "tags": record.tags or []
        })

    return result

@router.get("/stats",response_model=HistoryStatsResponse)
async def get_history_stats(
        current_user: dict = Depends(get_current_active_user),
        session: AsyncSession = Depends(get_db_session)
):
    """获取历史统计信息"""
    stats = await history_service.get_user_stats(
        session=session,
        user_id=current_user.get("id")
    )

    return stats

@router.get("/{record_id}", response_model=HistoryDetail)
async def get_history_detail(
        record_id: int,
        current_user: dict = Depends(get_current_active_user),
        session: AsyncSession = Depends(get_db_session)
):
    """获取历史记录详情"""
    record = await history_service.get_history_by_id(
        session=session,
        record_id=record_id,
        user_id=current_user.get("id")
    )

    if not record:
        raise HTTPException(status_code=404, detail="Record not found")

    # 确保image_path是相对路径，用于前端显示
    image_filename = os.path.basename(record.image_path)

    return {
        "id": record.id,
        "image_path": f"/api/images/{image_filename}",  # 转换为API路径
        "vision_result": record.vision_result,
        "rag_result": record.rag_result,
        "final_result": record.final_result,
        "created_at": record.created_at.isoformat(),
        "processing_time": record.processing_time,
        "tags": record.tags or [],
        "settings": record.settings
    }


@router.delete("/{record_id}")
async def delete_history(
        record_id: int,
        current_user: dict = Depends(get_current_active_user),
        session: AsyncSession = Depends(get_db_session)
):
    """删除历史记录"""
    success = await history_service.delete_history(
        session=session,
        record_id=record_id,
        user_id=current_user.get("id")
    )

    if not success:
        raise HTTPException(status_code=404, detail="Record not found")

    return {"message": "Record deleted successfully"}


