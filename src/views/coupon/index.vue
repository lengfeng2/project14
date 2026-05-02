<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { couponApi } from '@/api'
import type { Coupon } from '@/types'
import NavBar from '@/components/common/NavBar.vue'
import Loading from '@/components/common/Loading.vue'
import Empty from '@/components/common/Empty.vue'

const router = useRouter()

const coupons = ref<Coupon[]>([])
const loading = ref(false)
const currentTab = ref<'unused' | 'used' | 'expired'>('unused')

const tabs = [
  { value: 'unused' as const, label: '可使用' },
  { value: 'used' as const, label: '已使用' },
  { value: 'expired' as const, label: '已过期' }
]

const filteredCoupons = computed(() => {
  return coupons.value.filter(coupon => coupon.status === currentTab.value)
})

const switchTab = (tab: 'unused' | 'used' | 'expired') => {
  currentTab.value = tab
}

const goBack = () => {
  router.back()
}

const goToShopList = () => {
  router.push('/home')
}

onMounted(async () => {
  loading.value = true
  try {
    const res = await couponApi.getCoupons()
    if (res.code === 200) {
      coupons.value = res.data
    }
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="coupon-page">
    <NavBar title="我的红包" @back="goBack" />

    <div class="tabs">
      <div
        v-for="tab in tabs"
        :key="tab.value"
        class="tab-item"
        :class="{ active: currentTab === tab.value }"
        @click="switchTab(tab.value)"
      >
        {{ tab.label }}
      </div>
    </div>

    <div v-if="loading" class="loading-wrapper">
      <Loading size="large" />
    </div>

    <div v-else-if="filteredCoupons.length === 0" class="empty-wrapper">
      <Empty
        icon="🎫"
        text="暂无优惠券"
        show-button
        button-text="去逛逛"
        @click="goToShopList"
      />
    </div>

    <div v-else class="coupon-list">
      <div
        v-for="coupon in filteredCoupons"
        :key="coupon.id"
        class="coupon-card"
        :class="coupon.status"
      >
        <div class="coupon-left">
          <span class="coupon-value">¥{{ coupon.discount }}</span>
          <span class="coupon-condition">满{{ coupon.minAmount }}可用</span>
        </div>
        <div class="coupon-center">
          <div class="coupon-name">{{ coupon.name }}</div>
          <div class="coupon-valid">
            有效期至：{{ coupon.validEndTime.split(' ')[0] }}
          </div>
          <div v-if="coupon.status === 'unused'" class="coupon-action">
            <span class="use-btn">去使用</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.coupon-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-top: 44px;
  padding-top: calc(44px + env(safe-area-inset-top));
}

.tabs {
  display: flex;
  background-color: #ffffff;
  border-bottom: 1px solid #f0f0f0;
}

.tab-item {
  flex: 1;
  padding: 14px 0;
  text-align: center;
  font-size: 14px;
  color: #666666;
  cursor: pointer;
  position: relative;
}

.tab-item.active {
  color: #ff6b35;
  font-weight: 500;
}

.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 24px;
  height: 2px;
  background-color: #ff6b35;
  border-radius: 1px;
}

.loading-wrapper,
.empty-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px 0;
}

.coupon-list {
  padding: 12px;
}

.coupon-card {
  display: flex;
  margin-bottom: 12px;
  background-color: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  position: relative;
}

.coupon-card.unused {
  background: linear-gradient(135deg, #ff6b35 0%, #ff8c5a 100%);
}

.coupon-card.used,
.coupon-card.expired {
  background: #f5f5f5;
  opacity: 0.6;
}

.coupon-left {
  width: 100px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
}

.coupon-card.unused .coupon-left {
  background-color: rgba(255, 255, 255, 0.15);
}

.coupon-left::after {
  content: '';
  position: absolute;
  right: -6px;
  top: 50%;
  transform: translateY(-50%);
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: #f5f5f5;
}

.coupon-value {
  font-size: 32px;
  font-weight: bold;
  color: #ff6b35;
}

.coupon-card.unused .coupon-value {
  color: #ffffff;
}

.coupon-condition {
  font-size: 12px;
  color: #999999;
  margin-top: 4px;
}

.coupon-card.unused .coupon-condition {
  color: rgba(255, 255, 255, 0.8);
}

.coupon-center {
  flex: 1;
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.coupon-name {
  font-size: 15px;
  font-weight: 500;
  color: #333333;
  margin-bottom: 6px;
}

.coupon-card.unused .coupon-name {
  color: #ffffff;
}

.coupon-valid {
  font-size: 12px;
  color: #999999;
  margin-bottom: 8px;
}

.coupon-card.unused .coupon-valid {
  color: rgba(255, 255, 255, 0.7);
}

.coupon-action {
  display: flex;
  justify-content: flex-end;
}

.use-btn {
  padding: 6px 16px;
  background-color: #ffffff;
  color: #ff6b35;
  font-size: 12px;
  font-weight: 500;
  border-radius: 12px;
  cursor: pointer;
}
</style>
