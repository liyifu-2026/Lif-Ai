<script lang="ts" setup>
import { computed, defineAsyncComponent, ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const activeTab = ref('datasource')
const isSidebarCollapsed = ref(false)

const DatasourceManager = defineAsyncComponent(() => import('@/views/datasource/datasource-manager.vue'))
const UserManager = defineAsyncComponent(() => import('@/views/user/user-manager.vue'))
const LLMConfig = defineAsyncComponent(() => import('@/views/system/config/llm-config.vue'))
const PermissionConfig = defineAsyncComponent(() => import('@/views/system/permission/permission-list.vue'))
const TerminologyConfig = defineAsyncComponent(() => import('@/views/system/config/terminology-config.vue'))
const SqlExampleLibrary = defineAsyncComponent(() => import('@/views/system/config/sql-example-library.vue'))
const EmbeddingMigration = defineAsyncComponent(() => import('@/views/system/config/embedding-migration.vue'))

const menuItems = [
  { key: 'datasource', label: '库表配置', icon: 'i-ri:database-2-line' },
  { key: 'llm', label: '模型配置', icon: 'i-ri:ai-generate' },
  { key: 'user', label: '用户管理', icon: 'i-ri:user-settings-line' },
  { key: 'permission', label: '权限配置', icon: 'i-ri:shield-check-line' },
  { key: 'terminology', label: '术语配置', icon: 'i-ri:book-2-line' },
  { key: 'sql', label: 'SQL示例', icon: 'i-ri:code-s-slash-line' },
  { key: 'embedding', label: '数据迁移', icon: 'i-ri:refresh-line' },
]

const toggleSidebar = () => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value
}

const handleBack = () => {
  router.push({ name: 'ChatIndex' })
}
</script>

<template>
  <div class="system-settings-page">
    <div class="page-sidebar" :class="{ collapsed: isSidebarCollapsed }">
      <div class="sidebar-header">
        <div v-show="!isSidebarCollapsed" class="page-label">
          <span class="label-text">系统设置</span>
        </div>
        <button class="collapse-btn" @click="toggleSidebar" :title="isSidebarCollapsed ? '展开' : '收起'">
          <span class="i-ri:menu-3-line collapse-icon" :class="{ 'is-collapsed': isSidebarCollapsed }"></span>
        </button>
      </div>

      <nav class="sidebar-nav">
        <button
          v-for="item in menuItems"
          :key="item.key"
          class="nav-item"
          :class="{ active: activeTab === item.key, collapsed: isSidebarCollapsed }"
          :title="isSidebarCollapsed ? item.label : ''"
          @click="activeTab = item.key"
        >
          <span :class="[item.icon, 'nav-icon']"></span>
          <span v-show="!isSidebarCollapsed" class="nav-label">{{ item.label }}</span>
        </button>
      </nav>

      <div class="sidebar-footer">
        <button
          class="nav-item back-item"
          :class="{ collapsed: isSidebarCollapsed }"
          :title="isSidebarCollapsed ? '返回' : ''"
          @click="handleBack"
        >
          <span class="i-ri:arrow-left-s-line nav-icon"></span>
          <span v-show="!isSidebarCollapsed" class="nav-label">返回</span>
        </button>
      </div>
    </div>

    <main class="page-content">
      <div v-if="activeTab === 'datasource'" class="content-wrapper">
        <DatasourceManager />
      </div>
      <div v-else-if="activeTab === 'llm'" class="content-wrapper">
        <LLMConfig />
      </div>
      <div v-else-if="activeTab === 'user'" class="content-wrapper">
        <UserManager />
      </div>
      <div v-else-if="activeTab === 'permission'" class="content-wrapper">
        <PermissionConfig />
      </div>
      <div v-else-if="activeTab === 'terminology'" class="content-wrapper">
        <TerminologyConfig />
      </div>
      <div v-else-if="activeTab === 'sql'" class="content-wrapper">
        <SqlExampleLibrary />
      </div>
      <div v-else-if="activeTab === 'embedding'" class="content-wrapper">
        <EmbeddingMigration />
      </div>
    </main>
  </div>
</template>

<style lang="scss" scoped>
@use "@/styles/typography.scss" as *;

$sidebar-width: 220px;
$sidebar-collapsed-width: 64px;
$header-height: 64px;

.system-settings-page {
  display: flex;
  height: 100%;
  width: 100%;
  background: var(--c-bg);
  position: relative;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background:
      radial-gradient(ellipse 80% 50% at 20% 0%, rgba(var(--c-primary-rgb), 0.03) 0%, transparent 50%),
      radial-gradient(ellipse 60% 40% at 80% 100%, rgba(var(--c-primary-rgb), 0.02) 0%, transparent 50%);
    pointer-events: none;
  }
}

.page-sidebar {
  width: $sidebar-width;
  background: var(--c-surface);
  border-right: 1px solid var(--c-border);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  position: relative;
  z-index: 1;
  transition: width 0.3s cubic-bezier(0.16, 1, 0.3, 1);

  &.collapsed {
    width: $sidebar-collapsed-width;
  }
}

.sidebar-header {
  height: $header-height;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  border-bottom: 1px solid var(--c-border);
  background: var(--c-surface);

  .page-label {
    overflow: hidden;
  }

  .label-text {
    font-size: $font-size-md;
    font-weight: $font-weight-semibold;
    color: var(--c-text);
    letter-spacing: -0.02em;
  }
}

.collapse-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  border-radius: 6px;
  cursor: pointer;
  color: var(--c-text-muted);
  transition: all 0.2s ease;

  &:hover {
    background: var(--c-surface-muted);
    color: var(--c-text);
  }

  .collapse-icon {
    font-size: 18px;
    transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);

    &.is-collapsed {
      transform: rotate(180deg);
    }
  }
}

.sidebar-nav {
  flex: 1;
  padding: 12px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sidebar-footer {
  padding: 12px;
  border-top: 1px solid var(--c-border);
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 10px 12px;
  border: none;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  color: var(--c-text-secondary);
  font-size: $font-size-base;
  font-weight: $font-weight-medium;
  text-align: left;
  transition: all 0.2s ease;
  white-space: nowrap;

  &:hover {
    background: var(--c-surface-muted);
    color: var(--c-text);
  }

  &.active {
    background: rgba(var(--c-primary-rgb), 0.08);
    color: var(--c-primary);

    .nav-icon {
      color: var(--c-primary);
    }
  }

  &.collapsed {
    justify-content: center;
    padding: 10px;

    .nav-icon {
      margin-right: 0;
    }
  }

  &.back-item {
    color: var(--c-text-muted);

    &:hover {
      color: var(--c-text);
    }
  }
}

.nav-icon {
  font-size: 18px;
  flex-shrink: 0;
  transition: color 0.2s ease;
}

.nav-label {
  overflow: hidden;
  text-overflow: ellipsis;
}

.page-content {
  flex: 1;
  height: 100%;
  overflow: hidden;
  position: relative;
}

.content-wrapper {
  height: 100%;

  :deep(.datasource-manager .header .title-section .back-btn),
  :deep(.user-manager .header .title-section .back-btn),
  :deep(.llm-config .header .title-section .back-btn) {
    display: none !important;
  }

  :deep(.datasource-manager),
  :deep(.user-manager),
  :deep(.llm-config) {
    height: 100%;
    padding: 32px 40px;
  }
}
</style>
