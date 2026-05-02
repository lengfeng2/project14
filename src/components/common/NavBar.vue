<script setup lang="ts">
import { useRouter } from 'vue-router'

interface Props {
  title?: string
  showBack?: boolean
  bgColor?: string
  textColor?: string
}

withDefaults(defineProps<Props>(), {
  title: '',
  showBack: true,
  bgColor: '#ffffff',
  textColor: '#333333'
})

const emit = defineEmits<{
  (e: 'back'): void
}>()

const router = useRouter()

const goBack = () => {
  emit('back')
  if (router.back) {
    router.back()
  }
}
</script>

<template>
  <div class="nav-bar" :style="{ backgroundColor: bgColor }">
    <div class="nav-left" @click="goBack" v-if="showBack">
      <svg
        viewBox="0 0 1024 1024"
        :style="{ fill: textColor }"
        width="24"
        height="24"
      >
        <path
          d="M724.48 938.666667c-8.533333 0-17.066667-3.2-23.466667-9.6L277.333333 529.066667c-12.8-12.8-12.8-34.133333 0-46.933334L701.013333 94.933333c12.8-12.8 34.133333-12.8 46.933334 0s12.8 34.133333 0 46.933334L347.733333 505.6 747.946667 891.733333c12.8 12.8 12.8 34.133333 0 46.933334-6.4 6.4-14.933333 9.6-23.466667 9.6z"
        />
      </svg>
    </div>
    <div class="nav-title" :style="{ color: textColor }">
      {{ title }}
    </div>
    <div class="nav-right">
      <slot name="right"></slot>
    </div>
  </div>
</template>

<style scoped>
.nav-bar {
  position: fixed;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 750px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  z-index: 100;
  padding-top: env(safe-area-inset-top);
}

.nav-left {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  margin-left: -8px;
}

.nav-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-size: 17px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 60%;
}

.nav-right {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}
</style>
