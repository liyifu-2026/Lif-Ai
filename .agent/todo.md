# 待实现功能

## 知识库 RAG 查询功能

### 目标
让 chat 页面能够对已同步到 Dify 的知识库进行 RAG（检索增强生成）查询

### 已完成实现

#### 1. 后端 - 添加 Dify 检索 API 调用
- [x] **新增方法** `dify_retrieve(query, dataset_id, top_k=3)` 在 `knowledge_service.py`
  - 端点: `POST /datasets/{dataset_id}/retrieve`
  - 参数: query, retrieval_model (search_method, top_k, score_threshold 等)
  - 返回: 检索到的文档片段列表 (content, score, title, metadata)

#### 2. 后端 - 添加新的 qa_type
- [x] 在 `llm_service.py` 添加 `KNOWLEDGE_QA` 类型
  - 调用 Dify retrieve API 获取知识库内容
  - 将检索结果作为上下文调用 LLM
  - 流式返回答案

#### 3. 前端 - 知识库选择 UI
- [x] 在 chat 输入框旁边添加「知识库选择器」下拉菜单
- [x] 显示已同步 Dify ���知识库列表
- [x] 用户选择知识库后，查询使用该知识库进行 RAG

#### 4. 前端 - API 修改
- [x] 修改 `get_answer` 请求体，添加 `dataset_id` 字段
- [x] 前端传递选中的知识库 ID 到后端

---

### ⚠️ 待验证（需要实际运行测试）

1. **LLM 流式输出**：使用 `llm.astream(prompt)` 调用 LangChain `ChatOpenAI`，确保 `astream` 方法可用
2. **前端知识库选择器样式**：下拉弹窗样式可能需要根据实际界面调整

---

### 待修复

1. **错误处理完善**：检索失败或 LLM 调用失败时的用户体验优化
2. **空结果提示**：当知识库无相关内容时的友好提示

---

## 登录页公告栏

- [ ] **API 接口**: 获取公告列表
  - 路径: `GET /system/announcements`
  - 返回字段: `id`, `title`, `content`, `created_at`, `is_pinned`
- [ ] 公告数据从后端加载，而非前端写死
- [ ] 支持置顶公告 (`is_pinned` 优先显示)
- [ ] 分页加载 更多历史公告
- [ ] 右上角「查看更多」按钮跳转到公告列表页

---

## 待补充页面

- [ ] 公告列表页 `/announcements`
- [ ] 个人中心 `/profile`

---

## 待优化

- [ ] 统一面包屑导航
- [ ] 统一页面标题渲染
- [ ] 表格组件样式统一
- [ ] 空状态组件
- [ ] 加载骨架屏

---

## 已完成页面

- [x] **知识库管理器** `/knowledge` - 工业风卡片布局
- [x] **知识库详情页** `/knowledge-detail` - 文档管理（上传/删除）
- [x] **数据源管理页** `/datasources`
- [x] **需求管理器** `/knowledge-manager/demand`
- [x] **系统设置页** `/system-settings`
- [x] **用户管理页** `/users`
- [x] **知识库 RAG 问答** - Chat 页面知识库问答模式

---

## 已完成样式升级

- [x] 登录页 `/login` - 工业企业风，公告栏+登录卡
- [x] 对话页 `/chat` - 工业蓝配色，4px圆角
- [x] 默认首页 `/chat/default` - 工业风变量系统
- [x] 建议问题 `/chat/suggested` - 工业风格子
- [x] 系统设置侧边栏 - 4px圆角，工业蓝选中态
- [x] 用户管理页 - 工业灰变量
- [x] 页面标题 `AIX` → `ZhiNan`