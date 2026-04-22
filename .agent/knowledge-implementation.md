# 知识库页面实现说明

## 当前状态：⚠️ 未完成 / 仅为 UI 占位符

### 1. 页面文件位置

```
Aix-DB/web/src/views/knowledge/knowledge-manager.vue
```

### 2. 当前实现方式

当前页面**仅完成了 UI 部分**，使用需求管理（Demand Manager）的 API 作为数据源：

```javascript
// 第 37 行 - 调用需求管理 API
const res = await GlobalAPI.query_demand_records(1, 999999)

// 第 62 行 - 调用需求管理创建接口
const res = await GlobalAPI.insert_demand_manager({...})
```

**这不是真正的知识库功能**，只是借用需求管理的数据表。

### 3. UI 设计（已完成）

- 工业风设计系统圆角（4px）
- 工业蓝色强调顶边
- 卡片网格布局
- 搜索功能（UI）
- 新建知识库弹窗
- 中英双语标签

### 4. 存在的问题

| 问题 | 说明 |
|------|------|
| 数据借用 | 使用 `t_demand_records` 表，非独立知识库表 |
| 无法编辑 | 编辑功能未实现 |
| 无法删除 | 删除功能未实现 |
| 类型无效 | 创建时选择的类型参数未生效 |
| 不是持久化 | 创建的数据实际存到需求表，非知识库表 |

### 5. 需要实现的后端

需要新增以下 API 和数据库表：

```sql
-- 数据库表（待创建）
CREATE TABLE t_knowledge_base (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  type VARCHAR(50),  -- document, faq, api
  doc_count INT DEFAULT 0,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

```python
# 后端 API（待实现）
@bp.route("/knowledge/list", methods=["GET"])
def list_knowledge():
    ...

@bp.route("/knowledge/create", methods=["POST"])
def create_knowledge():
    ...

@bp.route("/knowledge/<id>", methods=["PUT"])
def update_knowledge():
    ...

@bp.route("/knowledge/<id>", methods=["DELETE"])
def delete_knowledge():
    ...
```

### 6. 前端需要修改

对接真实的知识库 API：

```javascript
// 替换现有的 API 调用
const res = await GlobalAPI.query_knowledge_list()  // 新接口
const res = await GlobalAPI.create_knowledge({...})  // 新接口
const res = await GlobalAPI.update_knowledge(id, {...}) // 新接口
const res = await GlobalAPI.delete_knowledge(id)   // 新接口
```

### 7. 相关文件

| 文件 | 路径 |
|------|------|
| 知识库页面 | `web/src/views/knowledge/knowledge-manager.vue` |
| 需求管理页面 | `web/src/views/knowledge/demand-manager.vue` |
| API 定义 | `web/src/api/index.ts` |

### 8. 下一步行动

1. 后端实现知识库 CRUD API
2. 数据库创建知识库表
3. 前端对接真实 API
4. 完成编辑/删除功能

---

**更新历史：**
- 2026-04-23: 初始版本，仅 UI 占位符