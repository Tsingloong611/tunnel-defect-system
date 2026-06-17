import os
import uuid
import time
from dis import Instruction

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel
from typing import Dict, Any, Optional, List
import json

from backend.app.models.user import User
from backend.app.utils.db import get_db_session
from backend.app.utils.extract_tag import extract_defect_type
from backend.app.utils.security import get_current_active_user
from backend.app.services.vision_service import vision_service
from backend.app.services.rag_service import rag_service
from backend.app.models.defect_record import DefectRecord
from backend.config.development import INSTRUCTION

router = APIRouter()


class AnalysisSettings(BaseModel):
    temperature: Optional[float] = 1.0
    min_p: Optional[float] = 0.1
    max_tokens: Optional[int] = 1024
    top_k: Optional[int] = 10
    instruction: Optional[str] = None


# 确保上传目录存在
UPLOAD_DIR = os.path.join(os.getcwd(), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/analyze")
async def analyze_defect(
        file: UploadFile = File(...),
        settings_json: str = Form(None),
        current_user: dict = Depends(get_current_active_user),
        session: AsyncSession = Depends(get_db_session)
):
    # 解析设置
    settings = json.loads(settings_json) if settings_json else {}
    print(settings)
    # 生成唯一文件名
    file_ext = os.path.splitext(file.filename)[1]
    image_filename = f"{uuid.uuid4()}{file_ext}"
    file_path = os.path.join(UPLOAD_DIR, image_filename)

    # 保存上传的图片
    try:
        # 读取文件内容
        file_content = await file.read()

        # 保存到本地文件系统
        with open(file_path, "wb") as f:
            print(f"图片保存{file_path}")
            f.write(file_content)

        # 开始计时
        start_time = time.time()

        # 步骤1: 使用视觉模型分析
        vision_result = await vision_service.process_image(
            file_content,
            instruction=settings.get("instruction", INSTRUCTION),
            settings=settings
        )

        if not vision_result["success"]:
            raise HTTPException(status_code=500,
                                detail=f"Vision model error: {vision_result.get('error', 'Unknown error')}")

        print(vision_result)
        # 步骤2: 将视觉模型结果传递给RAG服务
        # 检查是否启用流模式
        use_stream = settings.get("use_stream", False)  # 获取设置中的流模式参数

        if use_stream:
            # 步骤2: 使用流式查询接口
            rag_result = await rag_service.make_query_stream(
                query=vision_result["text"],
                settings={
                    "top_k": settings.get("top_k", 10)
                }
            )

        else:
            # 步骤2: 不使用流模式，直接查询
            rag_result = await rag_service.make_query_sync(
                query=vision_result["text"],
                settings={
                    "top_k": settings.get("top_k", 10)
                }
            )

        print(rag_result)
        if not rag_result["success"]:
            raise HTTPException(status_code=500,
                                detail=f"RAG service error: {rag_result.get('error', 'Unknown error')}")

        # 结束计时
        processing_time = time.time() - start_time

        # 这里取rag结果
        final_result = f"{rag_result['text']}"

        tags = []
        tags.append(extract_defect_type(vision_result["text"]))

        # 保存记录到数据库
        defect_record = DefectRecord(
            user_id=current_user.get("id"),  # 使用当前用户ID
            image_path=image_filename,
            vision_result=vision_result,
            rag_result=rag_result,
            final_result=final_result,
            settings=settings,
            processing_time=processing_time,
            tags=tags
        )

        session.add(defect_record)
        await session.commit()
        await session.refresh(defect_record)

        # 返回结果
        return {
            "id": defect_record.id,
            "vision_result": vision_result["text"],
            "rag_result": rag_result["text"],
            "final_result": final_result,
            "processing_time": processing_time
        }

    except Exception as e:
        # 发生错误时，如果文件已创建则删除
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/analyze/stream")
async def analyze_defect_stream(
        file: UploadFile = File(...),
        settings_json: str = Form(None),
        current_user: dict = Depends(get_current_active_user)
):
    # 解析设置
    settings = json.loads(settings_json) if settings_json else {}

    # 读取文件内容
    file_content = await file.read()

    # 步骤1: 使用视觉模型分析
    vision_result = await vision_service.process_image(
        file_content,
        instruction=settings.get("instruction", INSTRUCTION),
        settings=settings
    )

    if not vision_result["success"]:
        raise HTTPException(status_code=500,
                            detail=f"Vision model error: {vision_result.get('error', 'Unknown error')}")

    # 步骤2: 将视觉模型结果传递给RAG服务的流式接口
    async def stream_generator():
        # 先发送视觉模型结果
        yield f"视觉模型分析结果:\n{vision_result['text']}\n\nRAG系统补充分析:\n"

        # 然后流式发送RAG结果
        try:
            async for chunk in rag_service.make_query_stream(
                    query=vision_result["text"],
                    settings={"top_k": settings.get("top_k", 10)}
            ):
                yield chunk
        except Exception as e:
            yield f"\n\n处理出错: {str(e)}"

    # 返回流式响应
    return StreamingResponse(stream_generator(), media_type="text/plain")


@router.get("/settings")
async def get_settings(current_user: dict = Depends(get_current_active_user)):
    """获取分析设置选项"""
    return {
        "vision_settings": {
            "temperature": {
                "min": 0.1,
                "max": 2.0,
                "default": 1.0,
                "description": "控制生成结果的随机性"
            },
            "min_p": {
                "min": 0.0,
                "max": 1.0,
                "default": 0.1,
                "description": "控制生成的最小概率阈值"
            },
            "max_tokens": {
                "min": 100,
                "max": 2048,
                "default": 1024,
                "description": "控制生成文本的最大长度"
            }
        },
        "rag_settings": {
            "top_k": {
                "min": 1,
                "max": 20,
                "default": 10,
                "description": "控制RAG检索的文档数量"
            },
            "max_token_for_global_context": {
                "min": 1000,
                "max": 8000,
                "default": 4000,
                "description": "控制全局上下文的最大令牌数"
            }
        },
        "custom_instruction": {
            "default": "你是一位土木工程领域的专家，拥有丰富的一线公路隧道维护和运营经验。请根据以下图片，对隧道缺陷进行专业评估，指出缺陷类型、特征、位置及严重程度，给出专业意见。",
            "description": "自定义分析指令"
        }
    }


@router.post("/settings")
async def save_settings(
        settings: Dict[str, Any],
        current_user: dict = Depends(get_current_active_user),
        session: AsyncSession = Depends(get_db_session)
):
    """保存用户设置到数据库"""
    user = await session.get(User, current_user["id"])
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.settings = settings
    await session.commit()

    return {"message": "Settings saved successfully"}
