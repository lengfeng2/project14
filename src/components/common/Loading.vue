<script setup lang="ts">
interface Props {
  size?: 'small' | 'medium' | 'large'
  color?: string
}

withDefaults(defineProps<Props>(), {
  size: 'medium',
  color: '#ff6b35'
})

const sizeMap = {
  small: '20px',
  medium: '32px',
  large: '48px'
}
</script>

<template>
  <div class="loading-container">
    <div
      class="loading-spinner"
      :style="{ width: sizeMap[size], height: sizeMap[size], borderTopColor: color }"
    ></div>
  </div>
</template>

<style scoped>
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

.loading-spinner {
  border: 3px solid #f3f3f3;
  border-top: 3px solid;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>
