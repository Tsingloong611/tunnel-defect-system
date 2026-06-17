from datetime import datetime, timedelta
from typing import List

from sqlalchemy import func, desc
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from backend.app.models.defect_record import DefectRecord

class HistoryService:
    async def get_user_history(self, session: AsyncSession, user_id: int, skip: int = 0, limit: int = 10) -> List[DefectRecord]:
        result = await session.execute(
            select(DefectRecord)
            .where(DefectRecord.user_id == user_id)
            .order_by(DefectRecord.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        return result.scalars().all()

    from sqlalchemy import func, desc, select
    from backend.app.models.defect_record import DefectRecord
    from datetime import datetime, timedelta

    async def get_user_stats(self, session: AsyncSession, user_id: int):
        today = datetime.utcnow().date()
        week_start = today - timedelta(days=today.weekday())

        # 总数、今日、本周
        total = await session.scalar(
            select(func.count()).where(DefectRecord.user_id == user_id)
        )
        today_count = await session.scalar(
            select(func.count()).where(
                DefectRecord.user_id == user_id,
                func.date(DefectRecord.created_at) == today
            )
        )
        week_count = await session.scalar(
            select(func.count()).where(
                DefectRecord.user_id == user_id,
                DefectRecord.created_at >= week_start
            )
        )

        # 平均耗时
        avg_time = await session.scalar(
            select(func.avg(DefectRecord.processing_time)).where(DefectRecord.user_id == user_id)
        )

        # 最近一次处理耗时
        last_time_and_cost = await session.execute(
            select(DefectRecord.processing_time)
            .where(DefectRecord.user_id == user_id)
            .order_by(DefectRecord.created_at.desc())
            .limit(1)
        )
        last_processing_time = last_time_and_cost.scalar()

        # 标签统计（假设 tags 为 ARRAY 类型）
        tag_counts = await session.execute(
            select(func.unnest(DefectRecord.tags).label("tag"), func.count().label("count"))
            .where(DefectRecord.user_id == user_id)
            .group_by("tag")
            .order_by(desc("count"))
        )
        top_tags = [{"tag": row.tag, "count": row.count} for row in tag_counts]

        return {
            "total_records": total or 0,
            "today_records": today_count or 0,
            "week_records": week_count or 0,
            "average_processing_time": round(avg_time, 2) if avg_time else 0,
            "last_processing_time": round(last_processing_time, 2) if last_processing_time else None,
            "top_tags": top_tags
        }

    async def get_history_by_id(self, session: AsyncSession, record_id: int, user_id: int) -> DefectRecord:
        result = await session.execute(
            select(DefectRecord)
            .where((DefectRecord.id == record_id) & (DefectRecord.user_id == user_id))
        )
        return result.scalars().first()

    async def delete_history(self, session: AsyncSession, record_id: int, user_id: int) -> bool:
        record = await self.get_history_by_id(session, record_id, user_id)
        if not record:
            return False
        await session.delete(record)
        await session.commit()
        return True


# 单例实例
history_service = HistoryService()
