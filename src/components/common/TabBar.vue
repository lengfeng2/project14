<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()

const tabs = [
  { path: '/home', name: '首页', icon: '🏠' },
  { path: '/search', name: '发现', icon: '🔍' },
  { path: '/order', name: '订单', icon: '📋' },
  { path: '/profile', name: '我的', icon: '👤' }
]

const isActive = (path: string) => route.path === path

const navigateTo = (path: string) => {
  if (route.path !== path) {
    router.push(path)
  }
}

const cartCount = computed(() => cartStore.totalCount)
</script>

<template>
  <div class="tab-bar">
    <div
      v-for="tab in tabs"
      :key="tab.path"
      class="tab-item"
      :class="{ active: isActive(tab.path) }"
      @click="navigateTo(tab.path)"
    >
      <div class="tab-icon">
        <span>{{ tab.icon }}</span>
        <span v-if="tab.path === '/home' && cartCount > 0" class="tab-badge">
          {{ cartCount > 99 ? '99+' : cartCount }}
        </span>
      </div>
      <span class="tab-text">{{ tab.name }}</span>
    </div>
  </div>
</template>

<style scoped>
.tab-bar {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 750px;
  height: 60px;
  background-color: #ffffff;
  display: flex;
  justify-content: space-around;
  align-items: center;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
  z-index: 100;
  padding-bottom: env(safe-area-inset-bottom);
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  cursor: pointer;
  transition: all 0.2s;
}

.tab-item:active {
  opacity: 0.7;
}

.tab-icon {
  position: relative;
  font-size: 22px;
  line-height: 1;
  margin-bottom: 4px;
}

.tab-badge {
  position: absolute;
  top: -6px;
  right: -12px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  background-color: #ff6b35;
  color: #ffffff;
  font-size: 11px;
  font-weight: 500;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tab-text {
  font-size: 11px;
  color: #999999;
  transition: color 0.2s;
}

.tab-item.active .tab-text {
  color: #ff6b35;
  font-weight: 500;
}
</style>
