<script lang="ts" setup>
import { NButton } from 'naive-ui'

// 定义 props 接口以获取类型检查
interface Props {
  labels?: string[]
  disabled?: boolean
}

// 使用 withDefaults 提供默认值
const props = withDefaults(defineProps<Props>(), {
  labels: () => [],
  disabled: false,
})

// 自定义事件用于 子父组件传递事件信息
const emit = defineEmits(['suggested'])

// 定义默认按钮文案
const defaultLabels = []

// 计算属性用于决定实际使用的按钮文案
const buttonLabels = computed(() =>
  props.labels.length > 0 ? props.labels : defaultLabels,
)

// 点击事件处理函数
const handleClick = (index: number) => {
  if (props.disabled) {
    return
  }
  emit('suggested', index)
}
</script>

<template>
  <div class="suggested-container">
    <!-- 使用 v-for 指令循环渲染推荐问题，2x2网格布局 -->
    <div
      v-for="(text, index) in buttonLabels"
      :key="index"
      :class="['suggested-item', { 'suggested-item-disabled': disabled }]"
      @click="handleClick(index)"
    >
      {{ text }}
    </div>
  </div>
</template>

<style scoped>
.suggested-container {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  padding: 0 16px;
}

.suggested-item {
  background-color: #f8f9fa;
  border-radius: 4px;
  padding: 14px 16px;
  color: #1f2937;
  font-size: 14px;
  line-height: 1.6;
  font-weight: 400;
  font-family: "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  min-height: 52px;
  display: flex;
  align-items: center;
  word-break: break-word;
  letter-spacing: 0;
  text-align: left;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
  border: 1px solid transparent;
}

.suggested-item:hover {
  background-color: #f0f0f0;
  color: #1f2937;
  border-color: #d1d5db;
}

.suggested-item:active {
  background-color: #e5e5e5;
  transform: translateY(0);
}

.suggested-item-disabled {
  opacity: 0.5;
  cursor: not-allowed;
  pointer-events: none;
}

.suggested-item-disabled:hover {
  background-color: #f8f9fa;
  transform: none;
  border-color: transparent;
}
</style>
