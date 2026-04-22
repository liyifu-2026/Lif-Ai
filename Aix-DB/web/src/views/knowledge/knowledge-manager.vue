<script lang="ts" setup>
import IconifyIcon from '@/components/IconifyIcon/index.vue'
import * as GlobalAPI from '@/api'

const router = useRouter()
const message = useMessage()

const loading = ref(false)
const knowledgeList = ref<any[]>([])
const searchKey = ref('')

const showModal = ref(false)
const formRef = ref()
const formModel = reactive({
  name: '',
  description: '',
  type: 'document',
  syncToDify: true,
  indexing_technique: 'high_quality'
})

const typeOptions = [
  { label: '文档知识库 / Document', value: 'document' },
  { label: 'FAQ 知识库 / FAQ', value: 'faq' },
  { label: 'API 知识库 / API', value: 'api' },
]

const indexingOptions = [
  { label: '高质量 / High Quality', value: 'high_quality' },
  { label: '经济 / Economy', value: 'economy' },
]

const fetchKnowledgeList = async () => {
  loading.value = true
  try {
    const res = await GlobalAPI.query_knowledge_list(1, 999999)
    const json = await res.json()
    if (json?.data !== undefined) {
      knowledgeList.value = json.data.records
    } else {
      knowledgeList.value = []
    }
  } catch (e) {
    console.error(e)
    message.error('加载知识库列表失败')
  } finally {
    loading.value = false
  }
}

const handleCreate = () => {
  formModel.syncToDify = true
  formModel.indexing_technique = 'high_quality'
  showModal.value = true
}

const handleSubmit = async () => {
  try {
    await formRef.value?.validate()
  } catch (errors: any) {
    message.warning('请完善表单必填项')
    return
  }
  
  try {
    const res = await GlobalAPI.create_knowledge({
      name: formModel.name,
      description: formModel.description,
      doc_type: formModel.type,
      sync_to_dify: formModel.syncToDify,
      indexing_technique: formModel.indexing_technique,
    })
    const json = await res.json()
    if (json?.data !== undefined && json?.data) {
      message.success('知识库创建成功')
      showModal.value = false
      formModel.name = ''
      formModel.description = ''
      formModel.type = 'document'
      formModel.syncToDify = true
      formModel.indexing_technique = 'high_quality'
      fetchKnowledgeList()
    }
  } catch (e) {
    console.error(e)
    message.error('创建失败')
  }
}

const handleRowClick = (row: any) => {
  router.push({
    name: 'KnowledgeDetail',
    query: {
      id: row.id,
      dify_id: row.dify_dataset_id,
      name: row.name,
    }
  })
}

const rules = {
  name: {
    required: true,
    message: '请输入知识库名称',
    trigger: 'blur'
  }
}

const navigateToDemand = () => {
  router.push({ path: '/knowledge-manager' })
}

onMounted(() => {
  fetchKnowledgeList()
})
</script>

<template>
  <div class="knowledge-manager">
    <div class="page-header">
      <div class="header-left">
        <IconifyIcon icon="hugeicons:book-02" class="header-icon" />
        <div class="header-text">
          <h2 class="header-title">知识库管理 / Knowledge Base</h2>
          <span class="header-subtitle">管理与维护系统知识库资源</span>
        </div>
      </div>
      <div class="header-actions">
        <n-input
          v-model:value="searchKey"
          placeholder="搜索知识库..."
          clearable
          class="search-input"
        >
          <template #prefix>
            <IconifyIcon icon="hugeicons:search-01" />
          </template>
        </n-input>
        <n-button secondary class="action-btn" @click="navigateToDemand">
          <template #icon>
            <IconifyIcon icon="hugeicons:file-01" />
          </template>
          需求管理
        </n-button>
        <n-button type="primary" class="action-btn" @click="handleCreate">
          <template #icon>
            <IconifyIcon icon="hugeicons:add-01" />
          </template>
          新建知识库 / New
        </n-button>
      </div>
    </div>

    <div class="page-content">
      <div v-if="knowledgeList.length === 0 && !loading" class="empty-state">
        <IconifyIcon icon="hugeicons:database-01" class="empty-icon" />
        <p class="empty-title">暂无知识库 / No Knowledge Bases</p>
        <p class="empty-desc">点击右上角「新建知识库」创建第一个知识库</p>
      </div>

      <div v-else class="knowledge-grid">
        <div
          v-for="item in knowledgeList"
          :key="item.id"
          class="knowledge-card"
          @click="handleRowClick(item)"
        >
          <div class="card-top-bar"></div>
          <div class="card-body">
            <div class="card-header">
              <IconifyIcon icon="hugeicons:book-02" class="card-icon" />
              <span class="card-name">{{ item.name || '未命名' }}</span>
            </div>
            <p class="card-desc">{{ item.description || '暂无描述' }}</p>
            <div class="card-meta">
              <span class="meta-item">
                <IconifyIcon icon="hugeicons:file-02" />
                文档: {{ item.doc_count || 0 }}
              </span>
              <n-tag v-if="item.dify_dataset_id" size="small" type="success" round>
                已同步 Dify
              </n-tag>
              <span class="meta-item meta-time">
                {{ item.update_time || '--' }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <n-modal
      v-model:show="showModal"
      preset="dialog"
      title="新建知识库 / Create Knowledge Base"
      style="width: 520px"
    >
      <n-form ref="formRef" :model="formModel" :rules="rules" label-placement="left" label-width="100">
        <n-form-item label="名称 / Name" path="name">
          <n-input v-model:value="formModel.name" placeholder="请输入知识库名称" />
        </n-form-item>
        <n-form-item label="类型 / Type" path="type">
          <n-select v-model:value="formModel.type" :options="typeOptions" />
        </n-form-item>
        <n-form-item label="描述 / Desc" path="description">
          <n-input
            v-model:value="formModel.description"
            type="textarea"
            placeholder="请输入知识库描述"
            :rows="3"
          />
        </n-form-item>
        <n-form-item label="Dify / Sync" path="syncToDify">
          <n-switch v-model:value="formModel.syncToDify">
            <template #checked>同步</template>
            <template #unchecked>本地</template>
          </n-switch>
        </n-form-item>
        <n-form-item v-if="formModel.syncToDify" label="索引 / Index" path="indexing_technique">
          <n-select v-model:value="formModel.indexing_technique" :options="indexingOptions" />
        </n-form-item>
      </n-form>
      <template #action>
        <n-space>
          <n-button @click="showModal = false">取消 / Cancel</n-button>
          <n-button type="primary" @click="handleSubmit">创建 / Create</n-button>
        </n-space>
      </template>
    </n-modal>
  </div>
</template>

<style lang="scss" scoped>
$font-family-base: "Noto Sans SC", -apple-system, BlinkMacSystemFont, sans-serif;
$font-mono: "JetBrains Mono", ui-monospace, monospace;

$primary-color: #1e40af;
$primary-light: #2563eb;
$primary-bg: rgba(30, 64, 175, 8%);
$primary-border: rgba(30, 64, 175, 20%);

$text-primary: #1f2937;
$text-secondary: #64748b;
$text-muted: #6b7280;
$border-color: #d1d5db;
$bg-subtle: #f8f9fa;
$border-light: #e5e7eb;

$radius-base: 4px;
$shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.08);

.knowledge-manager {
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

.header-icon {
  font-size: 24px;
  color: $primary-color;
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
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;

  .search-input {
    width: 220px;
  }
}

.action-btn {
  font-family: $font-family-base;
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

.knowledge-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.knowledge-card {
  background: #fff;
  border: 1px solid $border-color;
  border-radius: $radius-base;
  box-shadow: $shadow-sm;
  overflow: hidden;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
  cursor: pointer;

  &:hover {
    border-color: $primary-light;
    box-shadow: $shadow-sm, 0 0 0 2px $primary-border;
  }
}

.card-top-bar {
  height: 3px;
  background: $primary-color;
}

.card-body {
  padding: 16px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.card-icon {
  font-size: 18px;
  color: $primary-color;
}

.card-name {
  font-size: 14px;
  font-weight: 600;
  color: $text-primary;
}

.card-desc {
  font-size: 13px;
  color: $text-muted;
  line-height: 1.5;
  margin: 0 0 12px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 8px;
  border-top: 1px solid $border-light;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: $text-muted;
  font-family: $font-family-base;
}

.meta-time {
  font-family: $font-mono;
  font-size: 10px;
}
</style>
