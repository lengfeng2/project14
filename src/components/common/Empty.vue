<script setup lang="ts">
interface Props {
  icon?: string
  text?: string
  showButton?: boolean
  buttonText?: string
}

withDefaults(defineProps<Props>(), {
  icon: '📭',
  text: '暂无数据',
  showButton: false,
  buttonText: '去逛逛'
})

const emit = defineEmits<{
  (e: 'click'): void
}>()
</script>

<template>
  <div class="empty-container">
    <div class="empty-icon">{{ icon }}</div>
    <div class="empty-text">{{ text }}</div>
    <button v-if="showButton" class="empty-button" @click="emit('click')">
      {{ buttonText }}
    </button>
  </div>
</template>

<style scoped>
.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 14px;
  color: #999999;
  margin-bottom: 20px;
}

.empty-button {
  padding: 10px 28px;
  background-color: #ff6b35;
  color: #ffffff;
  font-size: 14px;
  border-radius: 20px;
  cursor: pointer;
  transition: opacity 0.2s;
}

.empty-button:active {
  opacity: 0.8;
}
</style>
