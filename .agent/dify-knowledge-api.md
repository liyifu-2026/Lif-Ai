# Dify 知识库 API 说明

## 概述

Dify 提供完整的知识库 API，可用于程序化管理知识库、文档和文本块。支持自动化数据同步或集成到 CI/CD 流程。

**获取方式**：在 Dify 的 Knowledge 页面，点击右上角 **Service API** 获取 endpoint 和 API Key。

**注意**：一个 API Key 有权限操作该账户下所有知识库，需注意数据安全。

---

## API 端点

基础 URL: `https://api.dify.ai/v1`

认证方式：

```http
Authorization: Bearer {API_KEY}
```

---

## 1. 知识库管理

### 获取知识库列表

```
GET /datasets
```

**参数：**

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| page | integer | 1 | 页码 |
| limit | integer | 20 | 每页数量 |
| keyword | string | - | 按名称搜索 |
| include_all | boolean | false | 是否包含所有知识库（无论权限） |
| tag_ids | array | - | 标签 ID 筛选 |

**响应：**

```json
{
  "data": [
    {
      "id": "c42e2a6e-40b3-4330-96f8-f1e4d768e8c9",
      "name": "Product Documentation",
      "description": "产品 API 技术文档",
      "provider": "vendor",
      "permission": "only_me",
      "data_source_type": null,
      "indexing_technique": "high_quality",
      "app_count": 0,
      "document_count": 0,
      "word_count": 0,
      "created_by": "ad313dd6-ef04-4dd1-a5b0-c0f0b9e2e7e4",
      "author_name": "admin",
      "created_at": 1741267200,
      "updated_by": "ad313dd6-ef04-4dd1-a5b0-c0f0b9e2e7e4",
      "updated_at": 1741267200,
      "embedding_model": "text-embedding-3-small",
      "embedding_model_provider": "openai",
      "embedding_available": true,
      "retrieval_model_dict": {
        "search_method": "semantic_search",
        "reranking_enable": false,
        "reranking_mode": null,
        "reranking_model": {},
        "weights": null,
        "top_k": 3,
        "score_threshold_enabled": false,
        "score_threshold": null
      },
      "tags": [],
      "doc_form": "text_model",
      "external_knowledge_info": null,
      "external_retrieval_model": null,
      "doc_metadata": [],
      "built_in_field_enabled": true,
      "pipeline_id": null,
      "runtime_mode": null,
      "chunk_structure": null,
      "icon_info": null,
      "summary_index_setting": null,
      "is_published": false,
      "total_documents": 0,
      "total_available_documents": 0,
      "enable_api": true,
      "is_multimodal": false
    }
  ],
  "has_more": false,
  "limit": 20,
  "total": 1,
  "page": 1
}
```

**字段说明：**

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 知识库唯一标识 |
| name | string | 知识库名称 |
| description | string | 描述 |
| provider | string | 提供商：`vendor` 内部管理，`external` 外部知识库 |
| permission | string | 权限：`only_me`, `all_team_members`, `partial_members` |
| indexing_technique | string | 索引技术：`high_quality` 嵌入搜索，`economy` 关键词 |
| document_count | integer | 文档总数 |
| word_count | integer | 总字数 |
| embedding_model | string | 嵌入模型名称 |
| embedding_model_provider | string | 嵌入模型提供商 |
| retrieval_model_dict | object | 检索配置 |
| doc_form | string | 分块模式：`text_model`, `hierarchical_model`, `qa_model` |
| enable_api | boolean | 是否启用 API 访问 |

### 获取单个知识库详情

```
GET /datasets/{dataset_id}
```

返回知识库的详细信息，包括 embedding 模型、检索配置、文档统计等。

### 创建空知识库

```
POST /datasets
```

**请求：**

```json
{
  "name": "知识库名称",
  "description": "描述",
  "indexing_technique": "high_quality",
  "embedding_model": "text-embedding-3-small",
  "embedding_model_provider": "openai",
  "retrieval_model_dict": {
    "search_method": "semantic_search",
    "top_k": 3
  }
}
```

### 更新知识库

```
PUT /datasets/{dataset_id}
```

### 删除知识库

```
DELETE /datasets/{dataset_id}
```

---

## 2. 文档管理

### 获取文档列表

```
GET /datasets/{dataset_id}/documents
```

**参数：**

| 参数 | 类型 | 说明 |
|------|------|------|
| keyword | string | 按名称搜索 |
| indexing_status | string | 索引状态：`pending`, `completed`, `failed` |

**响应：**

```json
{
  "data": [
    {
      "id": "uuid",
      "dataset_id": "uuid",
      "name": "文档名称",
      "word_count": 1000,
      "indexing_status": "completed",
      "created_by": "user_uuid",
      "created_at": 1741267200,
      "updated_by": "user_uuid",
      "updated_at": 1741267200
    }
  ],
  "has_more": false,
  "limit": 20,
  "total": 1,
  "page": 1
}
```

### 创建文档（文本）

```
POST /datasets/{dataset_id}/documents
```

**请求：**

```json
{
  "name": "文档名称",
  "text": "文档内容...",
  "indexing_technique": "high_quality"
}
```

### 创建文档（文件上传）

```
POST /datasets/{dataset_id}/documents
```

使用 `form-data` 格式上传文件，支持 `.txt`, `.md`, `.pdf`, `.docx`, `.xlsx` 等格式。

### 更新文档（文本）

```
PUT /datasets/{dataset_id}/documents/{document_id}
```

### 删除文档

```
DELETE /datasets/{dataset_id}/documents/{document_id}
```

---

## 3. 文本块( Chunks )管理

### 添加文本块

```
POST /datasets/{dataset_id}/documents/{document_id}/chunks
```

**请求：**

```json
{
  "chunks": [
    {
      "content": "文本块内容",
      "content_gt": "原始内容（可选，用于对比）",
      "metadata": {}
    }
  ],
  "doc_form": "text_model"
}
```

### 获取文档的文本块

```
GET /datasets/{dataset_id}/documents/{document_id}/chunks
```

**参数：**

| 参数 | 类型 | 说明 |
|------|------|------|
| page | integer | 页码 |
| limit | integer | 每页数量 |

**响应：**

```json
{
  "data": [
    {
      "id": "chunk_id",
      "dataset_id": "dataset_id",
      "document_id": "document_id",
      "content": "文本块内容",
      "word_count": 100,
      "tokens": 0,
      "indexing_status": "completed",
      "hit_count": 0,
      "created_at": 1741267200,
      "created_by": "user_id"
    }
  ],
  "has_more": false,
  "limit": 20,
  "total": 1,
  "page": 1
}
```

### 更新文本块

```
PUT /datasets/{dataset_id}/documents/{document_id}/chunks/{chunk_id}
```

### 删除文本块

```
DELETE /datasets/{dataset_id}/documents/{document_id}/chunks/{chunk_id}
```

---

## 4. 外部知识库对接

### External Knowledge API

支持对接外部知识库服务，需要实现以下接口：

**请求**

```
POST /retrieval
```

```json
{
  "knowledge_id": "外部知识库ID",
  "query": "用户查询",
  "retrieval_setting": {
    "top_k": 5,
    "score_threshold": 0.0
  },
  "metadata_condition": {
    "logical_operator": "and",
    "conditions": [...]
  }
}
```

**响应**

```json
{
  "records": [
    {
      "content": "检索到的文本内容",
      "score": 0.95,
      "title": "文档标题",
      "metadata": {}
    }
  ]
}
```

---

## 5. 其他功能

- 元数据（metadata）管理
- 标签（tags）管理
- 全文检索和向量检索
- 检索结果重排序（reranking）

---

## 6. 环境变量配置

在 Aix-DB 后端 `.env.dev` 中配置：

```bash
# Dify API 配置
DIFY_API_KEY=your-dify-api-key
DIFY_API_BASE=https://api.dify.ai/v1
```

**获取步骤：**
1. 打开 Dify 面板 → Knowledge → 右上角 **Service API**
2. 创建 API Key 并复制
3. 获取 Endpoint URL（基础 URL）

---

## 错误码

| 错误码 | 说明 |
|--------|------|
| 400 | 请求参数错误 |
| 404 | 知识库/文档不存在 |
| 500 | 服务端错误 |

---

**更新历史：**
- 2026-04-23: 初始版本