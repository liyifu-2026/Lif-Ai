<script lang="tsx" setup>
import * as GlobalAPI from '@/api'
import IconifyIcon from '@/components/IconifyIcon/index.vue'
import { usePageAgent } from '@/hooks/usePageAgent'

/* ---------- 登录业务 ---------- */
const form = ref({ username: 'admin', password: '123456' })
const formRef = ref()
const message = useMessage()
const router = useRouter()
const userStore = useUserStore()
const loading = ref(false)
const currentTime = ref('')

const updateTime = () => {
  const now = new Date()
  currentTime.value = now.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

/* ---------- Page Agent ---------- */
const { initFromDefaultModel, destroyAgent } = usePageAgent()

/* ---------- 生命周期 ---------- */
onMounted(async () => {
  if (userStore.isLoggedIn) {
    router.push('/')
    return
  }
  await initFromDefaultModel()
  updateTime()
  setInterval(updateTime, 1000)
})

onBeforeUnmount(() => {
  destroyAgent()
})

/* ---------- 登录操作 ---------- */
const handleLogin = async () => {
  if (!form.value.username || !form.value.password) {
    message.warning('请输入用户名和密码')
    return
  }

  loading.value = true
  try {
    const res = await GlobalAPI.login(form.value.username, form.value.password)
    if (res && res.ok) {
      const data = await res.json()
      if (data.code === 200) {
        message.success('登录成功')
        userStore.login({ token: data.data.token })
        router.replace('/')
      } else {
        message.error(data.msg || '登录失败')
      }
    } else {
      message.error('服务器响应错误')
    }
  } catch (error) {
    message.error('网络请求异常')
    console.error(error)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-container">
    <!-- 顶部系统栏 -->
    <div class="sys-header">
      <div class="sys-brand">
        <IconifyIcon icon="hugeicons:ai-chat-02" class="sys-logo" />
        <span class="sys-name">Aix-DB</span>
      </div>
      <div class="sys-time">{{ currentTime }}</div>
    </div>

    <!-- 背景网格 -->
    <div class="grid-bg"></div>

    <div class="login-layout">
      <!-- 左侧公告栏 -->
      <div class="notice-panel">
        <div class="panel-header">
          <IconifyIcon icon="hugeicons:announcement" class="panel-icon" />
          <span class="panel-title">系统公告</span>
        </div>
        <div class="notice-list">
          <div class="notice-item">
            <span class="notice-date">2024-04-23</span>
            <span class="notice-text">系统升级维护通知：今晚 22:00-24:00 进行例行维护</span>
          </div>
          <div class="notice-item">
            <span class="notice-date">2024-04-20</span>
            <span class="notice-text">新增 ChatGPT 4o 模型支持</span>
          </div>
          <div class="notice-item">
            <span class="notice-date">2024-04-18</span>
            <span class="notice-text">优化 SQL 生成响应速度</span>
          </div>
        </div>
      </div>

      <!-- 右侧登录卡片 -->
      <div class="form-card">
        <div class="card-accent"></div>
        <div class="card-body">
          <div class="form-header">
            <span class="form-label">用户登录 / Login</span>
            <h2 class="form-title">欢迎回来</h2>
          </div>

          <n-form
            ref="formRef"
            size="large"
            @submit.prevent="handleLogin"
          >
            <n-form-item path="username" :show-label="false">
              <label class="field-label">用户标识 / Username</label>
              <n-input
                v-model:value="form.username"
                placeholder="请输入用户名"
                class="field-input"
              >
                <template #prefix>
                  <IconifyIcon icon="hugeicons:user" />
                </template>
              </n-input>
            </n-form-item>

            <n-form-item path="password" :show-label="false">
              <label class="field-label">登录密码 / Password</label>
              <n-input
                v-model:value="form.password"
                type="password"
                placeholder="请输入密码"
                class="field-input"
                show-password-on="click"
              >
                <template #prefix>
                  <IconifyIcon icon="hugeicons:lock" />
                </template>
              </n-input>
            </n-form-item>

            <n-form-item :show-label="false">
              <n-button
                type="primary"
                block
                class="submit-btn"
                :loading="loading"
                @click="handleLogin"
              >
                建立连接
                <template #icon>
                  <IconifyIcon icon="hugeicons:arrow-right-01" />
                </template>
              </n-button>
            </n-form-item>
          </n-form>
        </div>

        <!-- 安全底部 -->
        <div class="card-footer">
          <IconifyIcon icon="hugeicons:shield" class="footer-icon" />
          <span class="footer-text">安全连接 · 数据加密传输</span>
        </div>
      </div>
    </div>

    <!-- 底部元信息 -->
    <div class="meta-info">
      <span class="meta-version">v2.4.1</span>
      <span class="meta-time">{{ currentTime }}</span>
    </div>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

.login-container {
  --c-bg: #f8f9fa;
  --c-surface: #ffffff;
  --c-border: #d1d5db;
  --c-text: #1f2937;
  --c-text-muted: #6b7280;
  --c-accent: #1e40af;
  --c-accent-hover: #2563eb;
  --c-success: #059669;

  position: relative;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background-color: var(--c-bg);
  font-family: "Noto Sans SC", -apple-system, BlinkMacSystemFont, sans-serif;
}

/* ---------- 顶部系统栏 ---------- */
.sys-header {
  position: relative;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 48px;
  padding: 0 24px;
  background: #1f2937;
}

.sys-brand {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sys-logo {
  font-size: 20px;
  color: #60a5fa;
}

.sys-name {
  font-size: 14px;
  font-weight: 600;
  color: #f9fafb;
  letter-spacing: 0.5px;
}

.sys-time {
  font-family: "JetBrains Mono", monospace;
  font-size: 11px;
  color: #6b7280;
}

/* ---------- 背景网格 ---------- */
.grid-bg {
  position: absolute;
  inset: 0;
  top: 48px;
  background-image:
    linear-gradient(var(--c-border) 1px, transparent 1px),
    linear-gradient(90deg, var(--c-border) 1px, transparent 1px);
  background-size: 24px 24px;
  z-index: 1;
  opacity: 0.03;
}

/* ---------- 整体布局 ---------- */
.login-layout {
  position: relative;
  z-index: 10;
  display: flex;
  justify-content: center;
  align-items: center;
  flex: 1;
  padding: 24px;
  gap: 16px;
}

/* ---------- 公告栏 & 登录卡通用 ---------- */
.notice-panel,
.form-card {
  flex: 1;
  min-height: 420px;
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.notice-panel {
  max-width: 600px;
}

.form-card {
  max-width: 340px;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px 20px;
  background: #f9fafb;
  border-bottom: 1px solid var(--c-border);
}

.panel-icon {
  font-size: 16px;
  color: var(--c-accent);
}

.panel-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--c-text);
}

.notice-list {
  padding: 12px 20px;
}

.notice-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid #f3f4f6;
}

.notice-item:last-child {
  border-bottom: none;
}

.notice-date {
  font-family: "JetBrains Mono", monospace;
  font-size: 10px;
  color: var(--c-text-muted);
  flex-shrink: 0;
}

.notice-text {
  font-size: 12px;
  color: var(--c-text-muted);
  line-height: 1.5;
}

/* ---------- 右侧登录卡 ---------- */
.form-card {
  overflow: hidden;
  animation: slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.2s backwards;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}

.card-accent {
  height: 4px;
  background: var(--c-accent);
}

.card-body {
  padding: 32px;
}

.form-header {
  margin-bottom: 24px;
}

.form-label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 1px;
  color: var(--c-accent);
  margin-bottom: 6px;
  display: block;
}

.form-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--c-text);
  margin: 0;
}

/* ---------- 表单样式 ---------- */
.field-label {
  display: block;
  font-size: 12px;
  font-weight: 500;
  color: var(--c-text-muted);
  margin-bottom: 6px;
}

:deep(.field-input) {
  --n-border: 1px solid var(--c-border) !important;
  --n-border-hover: 1px solid #9ca3af !important;
  --n-border-focus: 1px solid var(--c-accent) !important;
  --n-box-shadow-focus: 0 0 0 2px rgba(30, 64, 175, 0.1) !important;
  border-radius: 4px !important;
  background-color: #f9fafb !important;
}

:deep(.field-input:hover),
:deep(.field-input.n-input--focus) {
  background-color: #fff !important;
}

:deep(.n-input__input-el) {
  height: 42px !important;
  color: var(--c-text) !important;
  font-weight: 500;
  font-size: 14px;
}

:deep(.n-input__placeholder) {
  color: var(--c-text-muted) !important;
  opacity: 0.7;
}

:deep(.n-input__prefix) {
  margin-right: 8px;
  color: var(--c-text-muted);
}

/* ---------- 提交按钮 ---------- */
.submit-btn {
  height: 44px;
  width: 100%;
  background: #1f2937 !important;
  border: none;
  color: #fff !important;
  font-weight: 600;
  font-size: 14px;
  border-radius: 4px;
  margin-top: 24px;
  transition: background-color 0.2s ease;
}

.submit-btn:hover {
  background: #374151 !important;
}

/* ---------- 卡片底部 ---------- */
.card-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 0;
  background: #f9fafb;
  border-top: 1px solid var(--c-border);
}

.footer-icon {
  font-size: 14px;
  color: var(--c-text-muted);
}

.footer-text {
  font-size: 11px;
  font-style: italic;
  color: var(--c-text-muted);
}

/* ---------- 底部元信息 ---------- */
.meta-info {
  position: absolute;
  bottom: 12px;
  right: 16px;
  z-index: 10;
  display: flex;
  gap: 16px;
}

.meta-version,
.meta-time {
  font-family: "JetBrains Mono", monospace;
  font-size: 10px;
  color: var(--c-text-muted);
  opacity: 0.6;
}

/* ---------- 响应式 ---------- */
@media (max-width: 768px) {
  .login-layout {
    flex-direction: column;
    padding: 24px 16px;
    gap: 16px;
  }

  .notice-panel,
  .form-card {
    width: 100%;
    max-width: 340px;
    min-height: auto;
  }

  .sys-header {
    padding: 0 16px;
  }

  .grid-bg {
    display: none;
  }
}
</style>