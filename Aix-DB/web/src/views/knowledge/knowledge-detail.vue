<script lang="ts" setup>
import IconifyIcon from '@/components/IconifyIcon/index.vue'
import * as GlobalAPI from '@/api'

const route = useRoute()
const router = useRouter()
const message = useMessage()

const knowledgeId = computed(() => route.query.id as string)
const difyDatasetId = computed(() => route.query.dify_id as string)
const knowledgeName = computed(() => route.query.name as string || '知识库')

const loading = ref(false)
const documentList = ref<any[]>([])
const showUploadModal = ref(false)
const showTextModal = ref(false)
const uploadLoading = ref(false)

const textForm = reactive({
  name: '',
  text: '',
})

const fetchDocuments = async () => {
  if (!difyDatasetId.value) return
  loading.value = true
  try {
    const res = await GlobalAPI.list_knowledge_documents(difyDatasetId.value, 1, 100)
    const json = await res.json()
    if (json?.data?.data) {
      documentList.value = json.data.data
    } else {
      documentList.value = []
    }
  } catch (e) {
    console.error(e)
    message.error('加载文档列表失败')
  } finally {
    loading.value = false
  }
}

const handleUploadFile = async (data: { file: any }) => {
  const file = data.file.file as File
  if (!difyDatasetId.value) return

  uploadLoading.value = true
  try {
    const res = await GlobalAPI.upload_document_file(difyDatasetId.value, file)
    const json = await res.json()
    if (json?.data) {
      message.success('文档上传成功')
      fetchDocuments()
    } else {
      message.error(json?.msg || '上传失败')
    }
  } catch (e) {
    console.error(e)
    message.error('上传失败')
  } finally {
    uploadLoading.value = false
  }
}

const handleCreateText = async () => {
  if (!textForm.name || !textForm.text) {
    message.warning('请填写文档名称和内容')
    return
  }
  if (!difyDatasetId.value) return

  uploadLoading.value = true
  try {
    const res = await GlobalAPI.create_document_by_text(difyDatasetId.value, textForm.name, textForm.text)
    const json = await res.json()
    if (json?.data) {
      message.success('文档创建成功')
      showTextModal.value = false
      textForm.name = ''
      textForm.text = ''
      fetchDocuments()
    } else {
      message.error(json?.msg || '创建失败')
    }
  } catch (e) {
    console.error(e)
    message.error('创建失败')
  } finally {
    uploadLoading.value = false
  }
}

const handleDeleteDocument = async (doc: any) => {
  if (!difyDatasetId.value) return
  try {
    const res = await GlobalAPI.delete_knowledge_document(difyDatasetId.value, doc.id)
    const json = await res.json()
    if (json?.data) {
      message.success('删除成功')
      fetchDocuments()
    } else {
      message.error(json?.msg || '删除失败')
    }
  } catch (e) {
    console.error(e)
    message.error('删除失败')
  }
}

const goBack = () => {
  router.push({ name: 'KnowledgeManager' })
}

const indexingStatusMap: Record<string, { label: string, type: 'success' | 'warning' | 'error' | 'default' }> = {
  completed: { label: '已完成', type: 'success' },
  indexing: { label: '索引中', type: 'warning' },
  paused: { label: '暂停', type: 'warning' },
  error: { label: '错误', type: 'error' },
}

const getStatusInfo = (status: string) => {
  return indexingStatusMap[status] || { label: status || '未知', type: 'default' as const }
}

onMounted(() => {
  fetchDocuments()
})
</script>

<template>
  <div class="knowledge-detail">
    <div class="page-header">
      <div class="header-left">
        <n-button text @click="goBack">
          <IconifyIcon icon="hugeicons:arrow-left-01" class="back-icon" />
        </n-button>
        <div class="header-text">
          <h2 class="header-title">{{ knowledgeName }}</h2>
          <span class="header-subtitle">
            <n-tag v-if="difyDatasetId" size="small" type="success" round style="margin-left: 8px">
              Dify 已连接
            </n-tag>
            <span v-else style="margin-left: 8px; color: #f59e0b; font-size: 12px">未连接 Dify</span>
          </span>
        </div>
      </div>
      <div class="header-actions" v-if="difyDatasetId">
        <n-button @click="showTextModal = true">
          <template #icon>
            <IconifyIcon icon="hugeicons:text-wrap" />
          </template>
          添加文本
        </n-button>
        <n-button type="primary" @click="showUploadModal = true">
          <template #icon>
            <IconifyIcon icon="hugeicons:upload-01" />
          </template>
          上传文档
        </n-button>
      </div>
    </div>

    <div class="page-content">
      <div v-if="!difyDatasetId" class="empty-state">
        <IconifyIcon icon="hugeicons:link-broken-01" class="empty-icon" />
        <p class="empty-title">未连接 Dify / Not Linked</p>
        <p class="empty-desc">此知识库未同步至 Dify，暂无文档管理功能</p>
      </div>

      <div v-else-if="loading" class="loading-state">
        <n-spin size="large" />
      </div>

      <div v-else-if="documentList.length === 0" class="empty-state">
        <IconifyIcon icon="hugeicons:file-02" class="empty-icon" />
        <p class="empty-title">暂无文档 / No Documents</p>
        <p class="empty-desc">点击「上传文档」或「添加文本」开始使用知识库</p>
      </div>

      <div v-else class="document-table">
        <n-table :bordered="false" :single-line="false" striped>
          <thead>
            <tr>
              <th>文档名称</th>
              <th style="width: 100px">字数</th>
              <th style="width: 100px">状态</th>
              <th style="width: 160px">创建时间</th>
              <th style="width: 100px">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="doc in documentList" :key="doc.id">
              <td>
                <div class="doc-name-cell">
                  <IconifyIcon icon="hugeicons:file-02" class="doc-icon" />
                  <span>{{ doc.name }}</span>
                </div>
              </td>
              <td>{{ doc.word_count ?? 0 }}</td>
              <td>
                <n-tag :type="getStatusInfo(doc.indexing_status).type" size="small">
                  {{ getStatusInfo(doc.indexing_status).label }}
                </n-tag>
              </td>
              <td class="mono-time">
                {{ doc.created_at ? new Date(doc.created_at * 1000).toLocaleString() : '--' }}
              </td>
              <td>
                <n-button text type="error" size="small" @click="handleDeleteDocument(doc)">
                  删除
                </n-button>
              </td>
            </tr>
          </tbody>
        </n-table>
      </div>
    </div>

    <n-modal
      v-model:show="showUploadModal"
      preset="dialog"
      title="上传文档 / Upload Document"
      style="width: 480px"
    >
      <n-upload
        :custom-request="handleUploadFile"
        :show-file-list="false"
        accept=".txt,.md,.pdf,.docx,.xlsx,.csv,.json"
      >
        <n-upload-dragger>
          <div style="padding: 20px 0">
            <IconifyIcon icon="hugeicons:upload-04" style="font-size: 40px; color: #6b7280" />
            <p style="margin: 8px 0 0; color: #6b7280; font-size: 14px">
              点击或拖拽文件到此处上传
            </p>
            <p style="margin: 4px 0 0; color: #9ca3af; font-size: 12px">
              支持 .txt .md .pdf .docx .xlsx .csv .json
            </p>
          </div>
        </n-upload-dragger>
      </n-upload>
      <n-spin v-if="uploadLoading" style="display: block; margin-top: 12px" />
    </n-modal>

    <n-modal
      v-model:show="showTextModal"
      preset="dialog"
      title="添加文本 / Add Text"
      style="width: 520px"
    >
      <n-form label-placement="left" label-width="80">
        <n-form-item label="文档名称">
          <n-input v-model:value="textForm.name" placeholder="请输入文档名称" />
        </n-form-item>
        <n-form-item label="文档内容">
          <n-input
            v-model:value="textForm.text"
            type="textarea"
            placeholder="请输入文档内容"
            :rows="8"
          />
        </n-form-item>
      </n-form>
      <template #action>
        <n-space>
          <n-button @click="showTextModal = false">取消</n-button>
          <n-button type="primary" :loading="uploadLoading" @click="handleCreateText">创建</n-button>
        </n-space>
      </template>
    </n-modal>
  </div>
</template>

<style lang="scss" scoped>
$font-family-base: "Noto Sans SC", -apple-system, BlinkMacSystemFont, sans-serif;
$font-mono: "JetBrains Mono", ui-monospace, monospace;
$primary-color: #1e40af;
$text-primary: #1f2937;
$text-secondary: #64748b;
$text-muted: #6b7280;
$border-light: #e5e7eb;
$border-color: #d1d5db;

.knowledge-detail {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #fff;
  font-family: $font-family-base;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1px solid $border-light;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.back-icon {
  font-size: 20px;
  color: $primary-color;
  cursor: pointer;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: $text-primary;
  margin: 0;
}

.header-subtitle {
  font-size: 12px;
  color: $text-muted;
  display: flex;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.page-content {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
}

.empty-icon {
  font-size: 48px;
  color: $border-color;
  margin-bottom: 16px;
}

.empty-title {
  font-size: 16px;
  font-weight: 600;
  color: $text-secondary;
  margin: 0 0 8px;
}

.empty-desc {
  font-size: 13px;
  color: $text-muted;
  margin: 0;
}

.loading-state {
  display: flex;
  justify-content: center;
  padding: 80px 0;
}

.document-table {
  .doc-name-cell {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .doc-icon {
    font-size: 16px;
    color: $primary-color;
  }

  .mono-time {
    font-family: $font-mono;
    font-size: 12px;
    color: $text-muted;
  }
}
</style>
