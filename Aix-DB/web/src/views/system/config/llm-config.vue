<script lang="ts" setup>
import { useDialog } from 'naive-ui'
import { onMounted, ref } from 'vue'
import { delete_model, fetch_model_list, set_default_model } from '@/api/aimodel'
import LLMForm from '@/components/llm/llm-form.vue'

const dialog = useDialog()

const loading = ref(false)
const modelList = ref<any[]>([])
const keywords = ref('')
const showForm = ref(false)
const currentModelId = ref<number | null>(null)

const fetchData = async () => {
  loading.value = true
  try {
    const res = await fetch_model_list(keywords.value)
    if (res.data) {
      modelList.value = res.data
    } else if (Array.isArray(res)) {
      modelList.value = res
    }
  } catch (e) {
    window.$ModalMessage.error('获取模型列表失败')
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  currentModelId.value = null
  showForm.value = true
}

const handleEdit = (item: any) => {
  currentModelId.value = item.id
  showForm.value = true
}

const handleDelete = (item: any) => {
  dialog.warning({
    title: '确认删除',
    content: `确定要删除模型 "${item.name}" 吗？`,
    positiveText: '删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      try {
        await delete_model(item.id)
        window.$ModalMessage.success('删除成功')
        fetchData()
      } catch (e: any) {
        const errorMsg = e?.msg || e?.message || '删除失败'
        window.$ModalMessage.error(errorMsg)
      }
    },
  })
}

const handleSetDefault = async (item: any) => {
  try {
    await set_default_model(item.id)
    window.$ModalMessage.success('设置成功')
    fetchData()
  } catch (e: any) {
    const errorMsg = e?.msg || e?.message || '设置失败'
    window.$ModalMessage.error(errorMsg)
  }
}

const handleSuccess = () => {
  fetchData()
}

const getSupplierName = (supplier: number) => {
  const map: Record<number, string> = {
    1: 'OpenAI', 2: 'Azure OpenAI', 3: 'Ollama', 4: 'vLLM',
    5: 'DeepSeek', 6: 'Qwen', 7: 'Moonshot', 8: 'ZhipuAI',
    10: 'MiniMax', 9: 'Other',
  }
  return map[supplier] || 'Unknown'
}

const getSupplierColor = (supplier: number) => {
  const colors: Record<number, string> = {
    1: '#10a37f', 2: '#007abc', 3: '#ff6f00', 4: '#9d4edd',
    5: '#0066cc', 6: '#7b2cbf', 7: '#0066cc', 8: '#10a37f',
    10: '#00c4ff', 9: '#64748b',
  }
  return colors[supplier] || '#64748b'
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="llm-config">
    <header class="config-header">
      <div class="header-left">
        <div class="header-accent"></div>
        <div class="header-content">
          <h1 class="page-title">大模型配置</h1>
          <p class="page-subtitle">管理 AI 模型连接与参数设置</p>
        </div>
      </div>
      <div class="header-actions">
        <n-input
          v-model:value="keywords"
          placeholder="搜索模型..."
          clearable
          class="search-input"
          @keyup.enter="fetchData"
        >
          <template #prefix>
            <span class="i-ri:search-line"></span>
          </template>
        </n-input>
        <n-button secondary @click="fetchData">
          <template #icon>
            <span class="i-ri:refresh-line"></span>
          </template>
        </n-button>
        <n-button type="primary" @click="handleAdd">
          <template #icon>
            <span class="i-ri:add-line"></span>
          </template>
          添加模型
        </n-button>
      </div>
    </header>

    <n-spin :show="loading">
      <div v-if="modelList.length > 0" class="model-grid">
        <article
          v-for="item in modelList"
          :key="item.id"
          class="model-card"
        >
          <div class="card-header">
            <div class="model-icon" :style="{ background: getSupplierColor(item.supplier) + '15' }">
              <span class="i-ri:ai-generate" :style="{ color: getSupplierColor(item.supplier) }"></span>
            </div>
            <div class="model-info">
              <h3 class="model-name">{{ item.name }}</h3>
              <span class="supplier-badge" :style="{ background: getSupplierColor(item.supplier) + '15', color: getSupplierColor(item.supplier) }">
                {{ getSupplierName(item.supplier) }}
              </span>
            </div>
            <n-tag v-if="item.default_model" type="success" size="small" round class="default-tag">
              <template #icon>
                <span class="i-ri:check-line"></span>
              </template>
              默认
            </n-tag>
          </div>

          <div class="card-meta">
            <div class="meta-row">
              <span class="meta-label">模型类型</span>
              <span class="meta-value">{{ item.model_type === 1 ? '大语言模型' : item.model_type === 2 ? 'Embedding' : 'Rerank' }}</span>
            </div>
            <div class="meta-row">
              <span class="meta-label">基础模型</span>
              <code class="meta-code" :title="item.base_model">{{ item.base_model }}</code>
            </div>
            <div class="meta-row">
              <span class="meta-label">API 域名</span>
              <code class="meta-code" :title="item.api_domain">{{ item.api_domain }}</code>
            </div>
          </div>

          <div class="card-actions">
            <n-button
              v-if="!item.default_model && item.model_type === 1"
              text
              size="small"
              type="primary"
              @click.stop="handleSetDefault(item)"
            >
              设为默认
            </n-button>
            <n-button text size="small" @click.stop="handleEdit(item)">
              <template #icon>
                <span class="i-ri:edit-line"></span>
              </template>
              编辑
            </n-button>
            <n-divider vertical />
            <n-button text size="small" type="error" @click.stop="handleDelete(item)">
              <template #icon>
                <span class="i-ri:delete-bin-line"></span>
              </template>
              删除
            </n-button>
          </div>
        </article>
      </div>

      <div v-else class="empty-state">
        <div class="empty-icon">
          <span class="i-ri:ai-generate"></span>
        </div>
        <h3 class="empty-title">暂无模型配置</h3>
        <p class="empty-desc">添加您的第一个 AI 模型以开始使用</p>
        <n-button type="primary" @click="handleAdd">
          <template #icon>
            <span class="i-ri:add-line"></span>
          </template>
          添加模型
        </n-button>
      </div>
    </n-spin>

    <LLMForm
      v-model:show="showForm"
      :model-id="currentModelId"
      @success="handleSuccess"
    />
  </div>
</template>

<style lang="scss" scoped>
@use "@/styles/typography.scss" as *;

.llm-config {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--c-bg);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    width: 60%;
    height: 40%;
    background: radial-gradient(ellipse at right top, rgba(var(--c-primary-rgb), 0.04) 0%, transparent 60%);
    pointer-events: none;
  }
}

.config-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  padding: 32px 40px;
  position: relative;
  z-index: 1;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-accent {
  width: 4px;
  height: 48px;
  background: linear-gradient(180deg, var(--c-primary) 0%, rgba(var(--c-primary-rgb), 0.3) 100%);
  border-radius: 2px;
}

.header-content {
  .page-title {
    @include h2-style;
    margin: 0 0 4px;
    font-size: $font-size-2xl;
  }

  .page-subtitle {
    margin: 0;
    font-size: $font-size-sm;
    color: var(--c-text-muted);
    font-weight: $font-weight-normal;
  }
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;

  .search-input {
    width: 240px;
  }
}

.model-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
  padding: 0 40px 40px;
  position: relative;
  z-index: 1;
}

.model-card {
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: 12px;
  padding: 24px;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  display: flex;
  flex-direction: column;

  &:hover {
    border-color: var(--c-border-strong);
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
  }
}

.card-header {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  margin-bottom: 20px;
}

.model-icon {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  .i-ri\:ai-generate {
    font-size: 24px;
  }
}

.model-info {
  flex: 1;
  min-width: 0;

  .model-name {
    margin: 0 0 8px;
    font-size: $font-size-md;
    font-weight: $font-weight-semibold;
    color: var(--c-text);
    letter-spacing: -0.02em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .supplier-badge {
    display: inline-block;
    font-size: $font-size-xs;
    font-weight: $font-weight-medium;
    padding: 3px 10px;
    border-radius: 999px;
    letter-spacing: 0.02em;
  }
}

.default-tag {
  flex-shrink: 0;
}

.card-meta {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
}

.meta-row {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: $font-size-sm;
}

.meta-label {
  color: var(--c-text-muted);
  width: 64px;
  flex-shrink: 0;
  font-weight: $font-weight-medium;
}

.meta-value {
  color: var(--c-text-secondary);
}

.meta-code {
  @include code-style;
  background: var(--c-surface-muted);
  padding: 2px 8px;
  border-radius: 4px;
  font-size: $font-size-xs;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 180px;
}

.card-actions {
  display: flex;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid var(--c-border-light);
  margin-top: auto;
}

.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 40px;
  text-align: center;
  position: relative;
  z-index: 1;

  .empty-icon {
    width: 72px;
    height: 72px;
    border-radius: 20px;
    background: var(--c-surface-muted);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 20px;

    .i-ri\:ai-generate {
      font-size: 32px;
      color: var(--c-text-muted);
    }
  }

  .empty-title {
    margin: 0 0 8px;
    font-size: $font-size-lg;
    font-weight: $font-weight-semibold;
    color: var(--c-text);
  }

  .empty-desc {
    margin: 0 0 24px;
    font-size: $font-size-sm;
    color: var(--c-text-muted);
  }
}
</style>
