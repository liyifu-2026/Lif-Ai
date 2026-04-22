from sanic import Blueprint, Request
from sanic_ext import openapi

from common.res_decorator import async_json_resp
from common.token_decorator import check_token
from common.param_parser import parse_params
from services.knowledge_service import (
    query_knowledge_list,
    create_knowledge,
    update_knowledge,
    delete_knowledge,
    dify_list_documents,
    dify_create_document_by_text,
    dify_create_document_by_file,
    dify_delete_document,
)
from model.schemas import (
    get_schema,
    QueryKnowledgeBaseRequest,
    CreateKnowledgeBaseRequest,
    UpdateKnowledgeBaseRequest,
    DeleteKnowledgeBaseRequest,
    BaseResponse,
)

bp = Blueprint("knowledgeBase", url_prefix="/knowledge")


@bp.post("/list")
@openapi.summary("分页查询知识库")
@openapi.tag("知识库管理")
@openapi.body({"application/json": {"schema": get_schema(QueryKnowledgeBaseRequest)}}, required=True)
@check_token
@async_json_resp
@parse_params
async def list_knowledge(request: Request, body: QueryKnowledgeBaseRequest):
    return await query_knowledge_list(body.page, body.limit, body.keyword)


@bp.post("/create")
@openapi.summary("创建知识库")
@openapi.tag("知识库管理")
@openapi.body({"application/json": {"schema": get_schema(CreateKnowledgeBaseRequest)}}, required=True)
@openapi.response(200, {"application/json": {"schema": get_schema(BaseResponse)}})
@check_token
@async_json_resp
@parse_params
async def create_knowledge_base(request: Request, body: CreateKnowledgeBaseRequest):
    username = None
    if hasattr(request.ctx, "user_payload"):
        username = request.ctx.user_payload.get("userName")
    return await create_knowledge(
        body.name,
        body.description,
        body.doc_type,
        body.sync_to_dify,
        body.indexing_technique,
        username,
    )


@bp.post("/update")
@openapi.summary("更新知识库")
@openapi.tag("知识库管理")
@openapi.body({"application/json": {"schema": get_schema(UpdateKnowledgeBaseRequest)}}, required=True)
@openapi.response(200, {"application/json": {"schema": get_schema(BaseResponse)}})
@check_token
@async_json_resp
@parse_params
async def update_knowledge_base(request: Request, body: UpdateKnowledgeBaseRequest):
    return await update_knowledge(body.id, body.name, body.description, body.doc_type)


@bp.post("/delete")
@openapi.summary("删除知识库")
@openapi.tag("知识库管理")
@openapi.body({"application/json": {"schema": get_schema(DeleteKnowledgeBaseRequest)}}, required=True)
@openapi.response(200, {"application/json": {"schema": get_schema(BaseResponse)}})
@check_token
@async_json_resp
@parse_params
async def delete_knowledge_base(request: Request, body: DeleteKnowledgeBaseRequest):
    return await delete_knowledge(body.ids)


@bp.post("/documents/list")
@openapi.summary("查询知识库文档列表")
@openapi.tag("知识库文档")
@check_token
@async_json_resp
async def list_documents(request: Request):
    dataset_id = request.json.get("dataset_id")
    page = request.json.get("page", 1)
    limit = request.json.get("limit", 20)
    keyword = request.json.get("keyword")
    if not dataset_id:
        return {"error": "dataset_id 必填"}
    return await dify_list_documents(dataset_id, page, limit, keyword)


@bp.post("/documents/create-text")
@openapi.summary("通过文本创建文档")
@openapi.tag("知识库文档")
@check_token
@async_json_resp
async def create_document_text(request: Request):
    dataset_id = request.json.get("dataset_id")
    name = request.json.get("name")
    text = request.json.get("text")
    indexing_technique = request.json.get("indexing_technique", "high_quality")
    if not dataset_id or not name or not text:
        return {"error": "dataset_id, name, text 必填"}
    return await dify_create_document_by_text(dataset_id, name, text, indexing_technique)


@bp.post("/documents/upload")
@openapi.summary("上传文件创建文档")
@openapi.tag("知识库文档")
@check_token
@async_json_resp
async def upload_document(request: Request):
    dataset_id = request.form.get("dataset_id")
    indexing_technique = request.form.get("indexing_technique", "high_quality")
    if not dataset_id:
        return {"error": "dataset_id 必填"}

    upload_file = request.files.get("file")
    if not upload_file:
        return {"error": "file 必填"}

    file_name = upload_file.name or "upload.txt"
    file_content = upload_file.body

    return await dify_create_document_by_file(dataset_id, file_name, file_content, indexing_technique)


@bp.post("/documents/delete")
@openapi.summary("删除文档")
@openapi.tag("知识库文档")
@check_token
@async_json_resp
async def delete_document(request: Request):
    dataset_id = request.json.get("dataset_id")
    document_id = request.json.get("document_id")
    if not dataset_id or not document_id:
        return {"error": "dataset_id, document_id 必填"}
    return await dify_delete_document(dataset_id, document_id)
