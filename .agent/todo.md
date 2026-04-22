# 待实现功能

## 登录页公告栏

- [ ] **API 接口**: 获取公告列表
  - 路径: `GET /system/announcements`
  - 返回字段: `id`, `title`, `content`, `created_at`, `is_pinned`
- [ ] 公告数据从后端加载，而非前端写死
- [ ] 支持置顶公告 (`is_pinned` 优先显示)
- [ ] 分页加载 更多历史公告
- [ ] 右上角「查看更多」按钮跳转到公告列表页

---

## ⚠️ 重要：知识库功能未真正实现

**现状：**
- `knowledge-manager.vue` 只是占位符改造，并非真正的知识库功能
- 当前复用了 `demand-manager` 的 API（需求管理），不是独立的知识库
- 创建/编辑/删除都无法真正生效到数据库

**需要实现：**

- [ ] **后端 API**: 知识库 CRUD 接口
  - `GET /knowledge/list` - 获取知识库列表
  - `POST /knowledge/create` - 创建知识库
  - `PUT /knowledge/:id` - 更新知识库
  - `DELETE /knowledge/:id` - 删除知识库
- [ ] **数据库表**: 独立的知识库表（t_knowledge_base）
- [ ] **前端对接**: 修改 `knowledge-manager.vue` 调用真实 API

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
- [ ] demand-manager.vue 样式升级为工业风（当前未改造）

---

## 组件库补充

- [ ] 双语切换开关
- [ ] 公告卡片组件
- [ ] 操作日志表格
- [ ] 数据源连接状态指示器

---

## 已完成页面

- [x] **知识库管理器** `/knowledge` - 工业风卡片布局（待对接真实 API）
- [x] **数据源管理页** `/datasources`
- [x] **需求管理器** `/knowledge-manager/demand`
- [x] **系统设置页** `/system-settings` - 侧边栏导航，工业蓝调
- [x] **用户管理页** `/users` - 表格 CRUD

---

## 已完成样式升级

- [x] 登录页 `/login` - 工业企业风，公告栏+登录卡
- [x] 对话页 `/chat` - 工业蓝配色，4px圆角
- [x] 默认首页 `/chat/default` - 工业风变量系统
- [x] 建议问题 `/chat/suggested` - 工业风格子
- [x] 系统设置侧边栏 - 4px圆角，工业蓝选中态
- [x] 用户管理页 - 工业灰变量