import io
import logging
import os
from datetime import datetime
from typing import Optional

import httpx
from sqlalchemy import desc

from common.exception import MyException
from constants.code_enum import SysCodeEnum
from model.db_connection_pool import get_db_pool
from model.db_models import TKnowledgeBase
from model.serializers import model_to_dict
from model.schemas import PaginatedResponse

logger = logging.getLogger(__name__)
pool = get_db_pool()


def _get_dify_config():
    return os.getenv("DIFY_API_KEY", ""), os.getenv("DIFY_API_BASE", "https://api.dify.ai/v1")


async def _dify_request(method: str, path: str, **kwargs):
    dify_api_key, dify_api_base = _get_dify_config()
    headers = kwargs.pop("headers", {})
    headers["Authorization"] = f"Bearer {dify_api_key}"
    if "Content-Type" not in headers:
        headers["Content-Type"] = "application/json"

    async with httpx.AsyncClient(timeout=60) as client:
        resp = await client.request(method, f"{dify_api_base}{path}", headers=headers, **kwargs)
        if resp.status_code in (200, 201):
            return resp.json()
        else:
            logger.error(f"Dify API {method} {path} failed: {resp.status_code} {resp.text}")
            raise MyException(SysCodeEnum.c_9999, f"Dify 请求失败: {resp.status_code} {resp.text}")


async def _call_dify_create_dataset(name: str, indexing_technique: str = "high_quality") -> Optional[str]:
    data = await _dify_request("POST", "/datasets", json={"name": name, "indexing_technique": indexing_technique})
    return data.get("id")


async def dify_list_documents(dataset_id: str, page: int = 1, limit: int = 20, keyword: str = None):
    params = {"page": page, "limit": limit}
    if keyword:
        params["keyword"] = keyword
    return await _dify_request("GET", f"/datasets/{dataset_id}/documents", params=params)


async def dify_create_document_by_text(dataset_id: str, name: str, text: str, indexing_technique: str = "high_quality"):
    if not text:
        text = "初始化空文档"
    payload = {
        "name": name,
        "text": text,
        "indexing_technique": indexing_technique,
        "process_rule": {
            "mode": "automatic",
        },
    }
    return await _dify_request("POST", f"/datasets/{dataset_id}/document/create_by_text", json=payload)


async def dify_create_document_by_file(dataset_id: str, file_name: str, file_content: bytes, indexing_technique: str = "high_quality"):
    dify_api_key, dify_api_base = _get_dify_config()
    headers = {"Authorization": f"Bearer {dify_api_key}"}

    import json
    data_str = json.dumps({
        "indexing_technique": indexing_technique,
        "process_rule": {"mode": "automatic"},
    }, ensure_ascii=False)

    async with httpx.AsyncClient(timeout=120) as client:
        resp = await client.post(
            f"{dify_api_base}/datasets/{dataset_id}/document/create_by_file",
            headers=headers,
            data={"data": data_str},
            files={"file": (file_name, io.BytesIO(file_content), "application/octet-stream")},
        )
        if resp.status_code in (200, 201):
            return resp.json()
        else:
            logger.error(f"Dify upload document failed: {resp.status_code} {resp.text}")
            raise MyException(SysCodeEnum.c_9999, f"Dify 上传文档失败: {resp.text}")


async def dify_delete_document(dataset_id: str, document_id: str):
    return await _dify_request("DELETE", f"/datasets/{dataset_id}/documents/{document_id}")


async def dify_list_chunks(dataset_id: str, document_id: str, page: int = 1, limit: int = 20):
    return await _dify_request("GET", f"/datasets/{dataset_id}/documents/{document_id}/chunks", params={"page": page, "limit": limit})


async def dify_retrieve(dataset_id: str, query: str, search_method: str = "semantic_search", top_k: int = 3, score_threshold: float = None):
    """
    调用 Dify 知识库检索 API

    Args:
        dataset_id: 知识库 ID
        query: 用户查询
        search_method: 检索方式 (keyword_search, semantic_search, hybrid_search)
        top_k: 返回结果数量
        score_threshold: 最低相似度分数

    Returns:
        检索结果列表 [{"content", "score", "title", "metadata"}]
    """
    payload = {
        "query": query,
        "retrieval_model": {
            "search_method": search_method,
            "top_k": top_k,
            "score_threshold_enabled": score_threshold is not None,
            "score_threshold": score_threshold,
        }
    }
    result = await _dify_request("POST", f"/datasets/{dataset_id}/retrieve", json=payload)
    return result.get("records", [])


async def query_knowledge_list(page: int, limit: int, keyword: Optional[str] = None):
    with pool.get_session() as session:
        query = session.query(TKnowledgeBase)

        if keyword:
            query = query.filter(TKnowledgeBase.name.ilike(f"%{keyword}%"))

        total_count = query.count()
        total_pages = (total_count + limit - 1) // limit if limit > 0 else 0

        records = query.order_by(desc(TKnowledgeBase.create_time)).offset((page - 1) * limit).limit(limit).all()

        result_list = [model_to_dict(r) for r in records]

        return PaginatedResponse(
            records=result_list,
            current_page=page,
            total_count=total_count,
            total_pages=total_pages,
        )


async def create_knowledge(name: str, description: Optional[str], doc_type: str, sync_to_dify: bool, indexing_technique: str, username: Optional[str] = None):
    dify_dataset_id = None
    dify_api_key, _ = _get_dify_config()

    if sync_to_dify:
        if not dify_api_key:
            raise MyException(SysCodeEnum.PARAM_ERROR, "未配置 DIFY_API_KEY，无法同步到 Dify")
        dify_dataset_id = await _call_dify_create_dataset(name, indexing_technique)

    with pool.get_session() as session:
        kb = TKnowledgeBase(
            name=name,
            description=description,
            doc_type=doc_type,
            dify_dataset_id=dify_dataset_id,
            indexing_technique=indexing_technique,
            doc_count=0,
            created_by=username,
            create_time=datetime.now(),
            update_time=datetime.now(),
        )
        session.add(kb)
        session.commit()
        session.refresh(kb)
        return model_to_dict(kb)


async def update_knowledge(id: int, name: Optional[str], description: Optional[str], doc_type: Optional[str]):
    with pool.get_session() as session:
        kb = session.query(TKnowledgeBase).filter(TKnowledgeBase.id == id).first()
        if not kb:
            raise MyException(SysCodeEnum.PARAM_ERROR, "知识库不存在")

        if name is not None:
            kb.name = name
        if description is not None:
            kb.description = description
        if doc_type is not None:
            kb.doc_type = doc_type
        kb.update_time = datetime.now()
        session.commit()
        return True


async def delete_knowledge(ids: list):
    with pool.get_session() as session:
        kbs = session.query(TKnowledgeBase).filter(TKnowledgeBase.id.in_(ids)).all()
        for kb in kbs:
            if kb.dify_dataset_id:
                try:
                    dify_api_key, dify_api_base = _get_dify_config()
                    if dify_api_key:
                        await _dify_request("DELETE", f"/datasets/{kb.dify_dataset_id}")
                except Exception as e:
                    logger.warning(f"Failed to delete Dify dataset {kb.dify_dataset_id}: {e}")
        session.query(TKnowledgeBase).filter(TKnowledgeBase.id.in_(ids)).delete(synchronize_session=False)
        session.commit()
        return True
