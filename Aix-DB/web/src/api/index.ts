// import { mockEventStreamText } from '@/data'
// import { currentHost } from '@/utils/location'
// import request from '@/utils/request'

/**
 * Event Stream 调用大模型接口 Ollama3 (Fetch 调用)
 */
export async function createOllama3Stylized(text, qa_type, uuid, chat_id, file_list, datasource_id, selected_skills?, dataset_id?) {
  const userStore = useUserStore()
  const token = userStore.getUserToken()
  const url = new URL(`${location.origin}/sanic/dify/get_answer`)
  const params = {}
  Object.keys(params).forEach((key) => {
    url.searchParams.append(key, params[key])
  })

  // 创建 AbortController 用于超时控制
  const controller = new AbortController()
  const timeoutId = setTimeout(() => {
    controller.abort()
  }, 36 * 60 * 1000) // 36分钟超时，需大于后端 TASK_TIMEOUT(30min)，超时链路：LLM(15min) < TASK(30min) < Sanic(35min) < 前端(36min)

  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      query: text,
      qa_type,
      uuid,
      chat_id,
      file_list,
      datasource_id,
      ...(selected_skills?.length ? { selected_skills } : {}),
      ...(dataset_id ? { dataset_id } : {}),
    }),
    signal: controller.signal, // 添加超时信号
  })

  return fetch(req).finally(() => {
    clearTimeout(timeoutId) // 清除超时定时器
  })
}

/**
 * 用户登录
 * @param username
 * @param password
 * @returns
 */
export async function login(username, password) {
  const url = new URL(`${location.origin}/sanic/user/login`)
  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      username,
      password,
    }),
  })
  return fetch(req)
}

/**
 * 查询用户对话历史
 * @param page
 * @param limit
 * @returns
 */
export async function query_user_qa_record(page, limit, search_text, chat_id) {
  const userStore = useUserStore()
  const token = userStore.getUserToken()
  const url = new URL(`${location.origin}/sanic/user/query_user_record`)
  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`, // 添加 token 到头部
    },
    body: JSON.stringify({
      page,
      size: limit, // 后端期望的字段名是 size，不是 limit
      search_text,
      chat_id,
    }),
  })
  return fetch(req)
}

/**
 * 查询用户对话历史列表（优化版，只返回必要字段）
 * @param page
 * @param limit
 * @param search_text
 * @returns
 */
export async function query_user_record_list(page, limit, search_text) {
  const userStore = useUserStore()
  const token = userStore.getUserToken()
  const url = new URL(`${location.origin}/sanic/user/query_user_record_list`)
  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`, // 添加 token 到头部
    },
    body: JSON.stringify({
      page,
      size: limit, // 后端期望的字段名是 size，不是 limit
      search_text,
    }),
  })
  return fetch(req)
}

/**
 * 删除对话历史记录
 * @param page
 * @param limit
 * @returns
 */
export async function delete_user_record(ids) {
  const userStore = useUserStore()
  const token = userStore.getUserToken()
  const url = new URL(`${location.origin}/sanic/user/delete_user_record`)
  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`, // 添加 token 到头部
    },
    body: JSON.stringify({
      record_ids: ids,
    }),
  })
  return fetch(req)
}

/**
 * 获取记录SQL语句
 * @param record_id
 * @returns
 */
export async function get_record_sql(record_id) {
  const userStore = useUserStore()
  const token = userStore.getUserToken()
  const url = new URL(`${location.origin}/sanic/user/get_record_sql`)
  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      record_id,
    }),
  })
  return fetch(req)
}

/**
 * 用户反馈
 * @param chat_id
 * @param rating
 * @returns
 */
export async function fead_back(chat_id, rating) {
  const userStore = useUserStore()
  const token = userStore.getUserToken()
  const url = new URL(`${location.origin}/sanic/user/dify_fead_back`)
  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`, // 添加 token 到头部
    },
    body: JSON.stringify({
      chat_id,
      rating,
    }),
  })
  return fetch(req)
}

/**
 * 问题建议
 * @param chat_id
 * @param rating
 * @returns
 */
export async function dify_suggested(chat_id) {
  const userStore = useUserStore()
  const token = userStore.getUserToken()
  const url = new URL(`${location.origin}/sanic/dify/get_dify_suggested`)
  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`, // 添加 token 到头部
    },
    body: JSON.stringify({
      chat_id,
    }),
  })
  return fetch(req)
}

/**
 * word 转 md
 * @param file_key
 * @returns
 */
export async function word_to_md(file_key) {
  const userStore = useUserStore()
  const token = userStore.getUserToken()
  const url = new URL(`${location.origin}/sanic/ta/word_to_md`)
  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`, // 添加 token 到头部
    },
    body: JSON.stringify({
      file_key,
    }),
  })
  return fetch(req)
}

/**
 * 查询项目列表
 * @param page
 * @param limit
 * @returns
 */
export async function query_demand_records(page, limit) {
  const userStore = useUserStore()
  const token = userStore.getUserToken()
  const url = new URL(`${location.origin}/sanic/ta/query_demand_records`)
  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`, // 添加 token 到头部
    },
    body: JSON.stringify({
      page,
      limit,
    }),
  })
  return fetch(req)
}

/**
 * 保存项目信息
 * @param project_data
 * @returns
 */
export async function insert_demand_manager(project_data) {
  const userStore = useUserStore()
  const token = userStore.getUserToken()
  const url = new URL(`${location.origin}/sanic/ta/insert_demand_manager`)
  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`, // 添加 token 到头部
    },
    body: JSON.stringify({
      project_data,
    }),
  })
  return fetch(req)
}

/**
 * 删除项目信息
 * @param id
 * @returns
 */
export async function delete_demand_records(id) {
  const userStore = useUserStore()
  const token = userStore.getUserToken()
  const url = new URL(`${location.origin}/sanic/ta/delete_demand_records`)
  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`, // 添加 token 到头部
    },
    body: JSON.stringify({
      id,
    }),
  })
  return fetch(req)
}

/**
 * 抽取功能点
 * @param doc_id
 * @returns
 */
export async function abstract_doc_func(doc_id) {
  const userStore = useUserStore()
  const token = userStore.getUserToken()
  const url = new URL(`${location.origin}/sanic/ta/abstract_doc_func`)
  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`, // 添加 token 到头部
    },
    body: JSON.stringify({
      doc_id,
    }),
  })
  return fetch(req)
}

/**
 * 停止对话
 * @param task_id
 * @param qa_type
 * @param rating
 * @returns
 */
export async function stop_chat(task_id, qa_type) {
  const userStore = useUserStore()
  const token = userStore.getUserToken()
  const url = new URL(`${location.origin}/sanic/dify/stop_chat`)
  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`, // 添加 token 到头部
    },
    body: JSON.stringify({
      task_id,
      qa_type,
    }),
  })
  return fetch(req)
}

/**
 * 恢复暂停的 Agent 对话（Agent 向用户提问后，用户回答继续执行）
 * @param thread_id 对话线程ID
 * @param user_input 用户回答
 */
export async function resumeChat(thread_id: string, user_input: string) {
  const userStore = useUserStore()
  const token = userStore.getUserToken()
  const url = new URL(`${location.origin}/sanic/dify/resume_chat`)

  const controller = new AbortController()
  const timeoutId = setTimeout(() => {
    controller.abort()
  }, 36 * 60 * 1000)

  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      thread_id,
      user_input,
    }),
    signal: controller.signal,
  })
  return fetch(req).finally(() => {
    clearTimeout(timeoutId)
  })
}

// 数据源相关 API 请使用 `./datasource` 模块

/**
 * 查询知识库列表
 */
export async function query_knowledge_list(page = 1, limit = 20, keyword = '') {
  const userStore = useUserStore()
  const token = userStore.getUserToken()
  const url = new URL(`${location.origin}/sanic/knowledge/list`)
  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      page,
      limit,
      keyword,
    }),
  })
  return fetch(req)
}

/**
 * 创建知识库
 */
export async function create_knowledge(data: {
  name: string
  description?: string
  doc_type?: string
  sync_to_dify?: boolean
  indexing_technique?: string
}) {
  const userStore = useUserStore()
  const token = userStore.getUserToken()
  const url = new URL(`${location.origin}/sanic/knowledge/create`)
  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  })
  return fetch(req)
}

/**
 * 更新知识库
 */
export async function update_knowledge(data: {
  id: number
  name?: string
  description?: string
  doc_type?: string
}) {
  const userStore = useUserStore()
  const token = userStore.getUserToken()
  const url = new URL(`${location.origin}/sanic/knowledge/update`)
  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  })
  return fetch(req)
}

/**
 * 删除知识库
 */
export async function delete_knowledge(ids: number[]) {
  const userStore = useUserStore()
  const token = userStore.getUserToken()
  const url = new URL(`${location.origin}/sanic/knowledge/delete`)
  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ ids }),
  })
  return fetch(req)
}

/**
 * 查询知识库文档列表 (Dify)
 */
export async function list_knowledge_documents(dataset_id: string, page = 1, limit = 20, keyword = '') {
  const userStore = useUserStore()
  const token = userStore.getUserToken()
  const url = new URL(`${location.origin}/sanic/knowledge/documents/list`)
  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ dataset_id, page, limit, keyword }),
  })
  return fetch(req)
}

/**
 * 通过文本创建文档 (Dify)
 */
export async function create_document_by_text(dataset_id: string, name: string, text: string, indexing_technique = 'high_quality') {
  const userStore = useUserStore()
  const token = userStore.getUserToken()
  const url = new URL(`${location.origin}/sanic/knowledge/documents/create-text`)
  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ dataset_id, name, text, indexing_technique }),
  })
  return fetch(req)
}

/**
 * 上传文件创建文档 (Dify)
 */
export async function upload_document_file(dataset_id: string, file: File, indexing_technique = 'high_quality') {
  const userStore = useUserStore()
  const token = userStore.getUserToken()
  const url = new URL(`${location.origin}/sanic/knowledge/documents/upload`)
  const formData = new FormData()
  formData.append('dataset_id', dataset_id)
  formData.append('file', file)
  formData.append('indexing_technique', indexing_technique)
  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    body: formData,
  })
  return fetch(req)
}

/**
 * 删除文档 (Dify)
 */
export async function delete_knowledge_document(dataset_id: string, document_id: string) {
  const userStore = useUserStore()
  const token = userStore.getUserToken()
  const url = new URL(`${location.origin}/sanic/knowledge/documents/delete`)
  const req = new Request(url, {
    mode: 'cors',
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ dataset_id, document_id }),
  })
  return fetch(req)
}
