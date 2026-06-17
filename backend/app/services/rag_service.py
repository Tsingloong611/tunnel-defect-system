import os
import json
import aiohttp
import asyncio
from typing import Optional, Dict, Any, AsyncGenerator, List

# Default configuration - adjust as needed
DEFAULT_RAG_URL = os.environ.get("RAG_API_URL", "http://127.0.0.1:9621")


class RAGService:
    def __init__(self, base_url=None):
        self.base_url = base_url or DEFAULT_RAG_URL

    async def make_query_sync(self,
                              query: str,
                              settings: Optional[Dict[str, Any]] = None,
                              conversation_history: Optional[List] = None) -> Dict[str, Any]:
        """
        同步发送查询并返回完整的响应字典
        """
        url = f"{self.base_url}/query/"

        headers = {
            "Content-Type": "application/json",
            "Accept": "application/json"
        }

        payload = {
            "mode": "global",
            "response_type": "Multiple Paragraphs",
            "top_k": 10,
            "max_token_for_text_unit": 4000,
            "max_token_for_global_context": 4000,
            "max_token_for_local_context": 4000,
            "only_need_context": False,
            "only_need_prompt": False,
            "stream": False,
            "history_turns": 3,
            "hl_keywords": [],
            "ll_keywords": [],
            "query": query,
            "conversation_history": [],
        }

        if settings:
            for key, value in settings.items():
                if key in payload:
                    payload[key] = value

        if conversation_history:
            payload["conversation_history"] = conversation_history

        async with aiohttp.ClientSession() as session:
            try:
                async with session.post(
                        url,
                        headers=headers,
                        json=payload,
                        timeout=60
                ) as response:
                    if response.status == 200:
                        result = await response.json()
                        # print(result)
                        return {"success": True, "text": result.get("response", "")}
                    else:
                        raise Exception(f"Error: {response.status}, {await response.text()}")
            except aiohttp.ClientError as e:
                return {"success": False, "error": f"连接错误: {str(e)}"}

    async def make_query_stream(self,
                                query: str,
                                settings: Optional[Dict[str, Any]] = None,
                                conversation_history: Optional[List] = None) -> AsyncGenerator[str, None]:
        """
        异步向RAG端点发送查询并处理流式响应
        """
        # 构建完整URL
        url = f"{self.base_url}/query/stream"

        # 准备请求头
        headers = {
            "Content-Type": "application/json",
            "Accept": "application/json"
        }

        # 初始化参数（可通过settings覆盖）
        payload = {
            "mode": "global",
            "response_type": "Multiple Paragraphs",
            "top_k": 10,
            "max_token_for_text_unit": 4000,
            "max_token_for_global_context": 4000,
            "max_token_for_local_context": 4000,
            "only_need_context": False,
            "only_need_prompt": False,
            "stream": True,
            "history_turns": 3,
            "hl_keywords": [],
            "ll_keywords": [],
            "query": query,
            "conversation_history": [],
        }

        # 更新设置，如果提供了
        if settings:
            for key, value in settings.items():
                if key in payload:
                    payload[key] = value

        # 添加历史对话，如果有
        if conversation_history:
            payload["conversation_history"] = conversation_history

        # 发送异步请求并获取流式响应
        async with aiohttp.ClientSession() as session:
            try:
                async with session.post(
                        url,
                        headers=headers,
                        json=payload,
                        timeout=60  # 添加超时设置
                ) as response:
                    # 检查响应状态
                    if response.status == 200:
                        # 处理流式响应
                        async for line in response.content:
                            decoded_line = line.decode('utf-8').strip()
                            if decoded_line:
                                # 移除可能的'data:'前缀，这是SSE格式的一部分
                                if decoded_line.startswith('data:'):
                                    data = decoded_line[5:].strip()
                                else:
                                    data = decoded_line

                                yield data
                    elif response.status == 422 or response.status == 400:
                        # 处理验证错误或请求错误
                        try:
                            error_content = await response.json()
                            error_detail = error_content.get("detail", "Validation error occurred")
                        except:
                            error_text = await response.text()
                            error_detail = f"Error response: {error_text}"

                        # 如果是令牌超限错误，我们提供更明确的错误信息
                        if "maximum context length" in str(error_detail):
                            raise ValueError(
                                f"令牌超限错误: {error_detail}\n"
                                f"尝试减少查询长度或限制检索的文档数量。"
                            )
                        else:
                            raise ValueError(f"验证错误: {error_detail}")
                    else:
                        error_text = await response.text()
                        raise Exception(f"错误: {response.status}, {error_text}")
            except aiohttp.ClientError as e:
                raise ConnectionError(f"连接错误: {str(e)}")


# Create an instance that can be imported by other modules
rag_service = RAGService()