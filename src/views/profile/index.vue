<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { orderApi } from '@/api'
import type { OrderStatus } from '@/types'

const router = useRouter()
const userStore = useUserStore()

const user = computed(() => userStore.user)
const isLoggedIn = computed(() => userStore.isLoggedIn)

const menuItems = [
  { icon: '📋', label: '我的订单', path: '/order', badge: null },
  { icon: '🎫', label: '我的红包', path: '/coupon', badge: null },
  { icon: '📍', label: '地址管理', path: '/address', badge: null },
  { icon: '⚙️', label: '设置', path: null, badge: null },
  { icon: '❓', label: '帮助与反馈', path: null, badge: null },
  { icon: 'ℹ️', label: '关于我们', path: null, badge: null }
]

const orderTabs = [
  { status: 'pending' as OrderStatus, icon: '💳', label: '待付款' },
  { status: 'paid' as OrderStatus, icon: '🍳', label: '待接单' },
  { status: 'preparing' as OrderStatus, icon: '👨‍🍳', label: '备餐中' },
  { status: 'shipping' as OrderStatus, icon: '🛵', label: '配送中' },
  { status: 'completed' as OrderStatus, icon: '✅', label: '已完成' }
]

const navigateTo = (path: string | null) => {
  if (path) {
    router.push(path)
  }
}

const goToLogin = () => {
  router.push('/login')
}

const goToOrderList = (status?: OrderStatus) => {
  if (status) {
    router.push(`/order?status=${status}`)
  } else {
    router.push('/order')
  }
}

const logout = () => {
  const confirmed = confirm('确定要退出登录吗？')
  if (confirmed) {
    userStore.logout()
  }
}

onMounted(async () => {
  if (isLoggedIn.value) {
    await userStore.getUserInfo()
  }
})
</script>

<template>
  <div class="profile-page">
    <div class="profile-header">
      <template v-if="isLoggedIn">
        <div class="user-info">
          <img :src="user?.avatar" :alt="user?.nickname" class="user-avatar" />
          <div class="user-detail">
            <h2 class="user-name">{{ user?.nickname || '用户' }}</h2>
            <p class="user-phone">{{ user?.phone }}</p>
          </div>
        </div>
        <button class="logout-btn" @click="logout">退出</button>
      </template>
      <template v-else>
        <div class="login-prompt" @click="goToLogin">
          <div class="avatar-placeholder">👤</div>
          <div class="login-text">
            <p class="login-title">登录/注册</p>
            <p class="login-desc">登录后享受更多优惠</p>
          </div>
        </div>
      </template>
    </div>

    <div class="order-section">
      <div class="section-header" @click="goToOrderList()">
        <span class="section-title">我的订单</span>
        <span class="section-more">全部订单 ›</span>
      </div>
      <div class="order-tabs">
        <div
          v-for="tab in orderTabs"
          :key="tab.status"
          class="order-tab"
          @click="goToOrderList(tab.status)"
        >
          <div class="tab-icon">{{ tab.icon }}</div>
          <span class="tab-label">{{ tab.label }}</span>
        </div>
      </div>
    </div>

    <div class="menu-section">
      <div
        v-for="(item, index) in menuItems"
        :key="index"
        class="menu-item"
        @click="navigateTo(item.path)"
      >
        <div class="menu-left">
          <span class="menu-icon">{{ item.icon }}</span>
          <span class="menu-label">{{ item.label }}</span>
        </div>
        <div class="menu-right">
          <span class="menu-badge" v-if="item.badge">{{ item.badge }}</span>
          <span class="menu-arrow">›</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.profile-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 80px;
  padding-top: env(safe-area-inset-top);
}

.profile-header {
  background: linear-gradient(135deg, #ff6b35 0%, #ff8c5a 100%);
  padding: 24px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(255, 255, 255, 0.5);
}

.user-detail {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.user-name {
  font-size: 18px;
  font-weight: 500;
  color: #ffffff;
  margin: 0;
}

.user-phone {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
  margin: 0;
}

.logout-btn {
  padding: 8px 16px;
  background-color: rgba(255, 255, 255, 0.2);
  color: #ffffff;
  font-size: 13px;
  border-radius: 16px;
  cursor: pointer;
}

.login-prompt {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}

.avatar-placeholder {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
}

.login-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.login-title {
  font-size: 18px;
  font-weight: 500;
  color: #ffffff;
  margin: 0;
}

.login-desc {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
  margin: 0;
}

.order-section {
  background-color: #ffffff;
  margin-top: 8px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
}

.section-title {
  font-size: 15px;
  font-weight: 500;
  color: #333333;
}

.section-more {
  font-size: 13px;
  color: #999999;
}

.order-tabs {
  display: flex;
  justify-content: space-around;
  padding: 16px 0;
}

.order-tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.tab-icon {
  font-size: 24px;
}

.tab-label {
  font-size: 12px;
  color: #666666;
}

.menu-section {
  background-color: #ffffff;
  margin-top: 8px;
}

.menu-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.menu-icon {
  font-size: 20px;
}

.menu-label {
  font-size: 14px;
  color: #333333;
}

.menu-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.menu-badge {
  padding: 2px 6px;
  background-color: #ff6b35;
  color: #ffffff;
  font-size: 11px;
  border-radius: 8px;
}

.menu-arrow {
  font-size: 14px;
  color: #cccccc;
}
</style>
