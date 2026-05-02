<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { orderApi } from '@/api'
import { useCartStore } from '@/stores/cart'
import type { Order, OrderStatus, OrderItem } from '@/types'
import NavBar from '@/components/common/NavBar.vue'
import Loading from '@/components/common/Loading.vue'
import Empty from '@/components/common/Empty.vue'

const router = useRouter()
const cartStore = useCartStore()

const orders = ref<Order[]>([])
const loading = ref(false)
const currentTab = ref<OrderStatus | 'all'>('all')

const tabs = [
  { value: 'all' as const, label: '全部' },
  { value: 'pending' as const, label: '待支付' },
  { value: 'paid' as const, label: '待接单' },
  { value: 'preparing' as const, label: '备餐中' },
  { value: 'shipping' as const, label: '配送中' },
  { value: 'completed' as const, label: '已完成' }
]

const filteredOrders = computed(() => {
  if (currentTab.value === 'all') {
    return orders.value
  }
  return orders.value.filter(order => order.status === currentTab.value)
})

const fetchOrders = async () => {
  loading.value = true
  try {
    const res = await orderApi.getOrders(currentTab.value === 'all' ? undefined : currentTab.value)
    if (res.code === 200) {
      orders.value = res.data
    }
  } finally {
    loading.value = false
  }
}

const switchTab = (tab: OrderStatus | 'all') => {
  currentTab.value = tab
  fetchOrders()
}

const goToOrderDetail = (orderId: number) => {
  router.push(`/order/${orderId}`)
}

const goToShop = async (order: Order) => {
  cartStore.clearShopCart(order.shopId)
  
  for (const item of order.items) {
    await cartStore.addItem({
      productId: item.productId,
      productName: item.productName,
      productImage: item.productImage,
      price: item.price,
      quantity: item.quantity,
      specs: item.specs,
      shopId: order.shopId,
      shopName: order.shopName
    })
  }
  
  router.push(`/shop/${order.shopId}`)
}

const cancelOrder = async (order: Order) => {
  const confirmed = confirm('确定要取消订单吗？')
  if (confirmed) {
    const res = await orderApi.cancelOrder(order.id)
    if (res.code === 200 && res.data) {
      fetchOrders()
    }
  }
}

const payOrder = async (order: Order) => {
  const res = await orderApi.payOrder(order.id)
  if (res.code === 200 && res.data) {
    alert('支付成功！')
    fetchOrders()
  }
}

const confirmOrder = async (order: Order) => {
  const confirmed = confirm('确定要确认收货吗？')
  if (confirmed) {
    const res = await orderApi.confirmOrder(order.id)
    if (res.code === 200 && res.data) {
      fetchOrders()
    }
  }
}

const goBack = () => {
  router.back()
}

const goToShopList = () => {
  router.push('/home')
}

onMounted(() => {
  fetchOrders()
})
</script>

<template>
  <div class="order-page">
    <NavBar title="我的订单" @back="goBack" />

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

    <div v-else-if="filteredOrders.length === 0" class="empty-wrapper">
      <Empty
        icon="📋"
        text="暂无订单"
        show-button
        button-text="去逛逛"
        @click="goToShopList"
      />
    </div>

    <div v-else class="order-list">
      <div
        v-for="order in filteredOrders"
        :key="order.id"
        class="order-card"
        @click="goToOrderDetail(order.id)"
      >
        <div class="order-header">
          <div class="shop-info">
            <img :src="order.shopLogo" :alt="order.shopName" class="shop-logo" />
            <span class="shop-name">{{ order.shopName }}</span>
          </div>
          <span class="order-status">{{ order.statusText }}</span>
        </div>

        <div class="order-items">
          <div
            v-for="item in order.items.slice(0, 2)"
            :key="item.id"
            class="order-item"
          >
            <img :src="item.productImage" :alt="item.productName" class="item-image" />
            <div class="item-info">
              <p class="item-name">{{ item.productName }}</p>
              <p v-if="item.specs" class="item-specs">{{ item.specs }}</p>
            </div>
            <div class="item-price">
              <span>¥{{ item.price }}</span>
              <span class="item-count">x{{ item.quantity }}</span>
            </div>
          </div>
          <div v-if="order.items.length > 2" class="more-items">
            共{{ order.items.length }}件商品
          </div>
        </div>

        <div class="order-footer">
          <div class="order-time">
            {{ order.createTime }}
          </div>
          <div class="order-actions">
            <div class="order-total">
              <span class="total-label">实付：</span>
              <span class="total-price">¥{{ order.payAmount.toFixed(2) }}</span>
            </div>
            <div class="action-buttons" @click.stop>
              <button
                v-if="order.status === 'pending'"
                class="btn-cancel"
                @click="cancelOrder(order)"
              >
                取消订单
              </button>
              <button
                v-if="order.status === 'pending'"
                class="btn-primary"
                @click="payOrder(order)"
              >
                去支付
              </button>
              <button
                v-if="order.status === 'shipping'"
                class="btn-primary"
                @click="confirmOrder(order)"
              >
                确认收货
              </button>
              <button
                v-if="order.status === 'completed'"
                class="btn-secondary"
                @click="goToShop(order)"
              >
                再来一单
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.order-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-top: 44px;
  padding-top: calc(44px + env(safe-area-inset-top));
  padding-bottom: 80px;
}

.tabs {
  display: flex;
  background-color: #ffffff;
  overflow-x: auto;
  border-bottom: 1px solid #f0f0f0;
  scrollbar-width: none;
}

.tabs::-webkit-scrollbar {
  display: none;
}

.tab-item {
  flex-shrink: 0;
  padding: 14px 16px;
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

.order-list {
  margin-top: 8px;
}

.order-card {
  background-color: #ffffff;
  margin-bottom: 8px;
  cursor: pointer;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.shop-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.shop-logo {
  width: 24px;
  height: 24px;
  border-radius: 4px;
  object-fit: cover;
}

.shop-name {
  font-size: 14px;
  font-weight: 500;
  color: #333333;
}

.order-status {
  font-size: 13px;
  color: #ff6b35;
  font-weight: 500;
}

.order-items {
  padding: 12px 16px;
}

.order-item {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.order-item:last-child {
  margin-bottom: 0;
}

.item-image {
  width: 60px;
  height: 60px;
  border-radius: 6px;
  object-fit: cover;
  flex-shrink: 0;
}

.item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.item-name {
  font-size: 14px;
  color: #333333;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-specs {
  font-size: 12px;
  color: #999999;
  margin: 0;
}

.item-price {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.item-price span {
  font-size: 14px;
  color: #333333;
}

.item-count {
  font-size: 12px;
  color: #999999;
}

.more-items {
  text-align: right;
  font-size: 12px;
  color: #999999;
  margin-top: 8px;
}

.order-footer {
  padding: 12px 16px;
  border-top: 1px solid #f0f0f0;
}

.order-time {
  font-size: 12px;
  color: #999999;
  margin-bottom: 12px;
}

.order-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.order-total {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.total-label {
  font-size: 13px;
  color: #666666;
}

.total-price {
  font-size: 16px;
  font-weight: 500;
  color: #ff6b35;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.btn-cancel {
  height: 32px;
  padding: 0 16px;
  background-color: #ffffff;
  border: 1px solid #dddddd;
  color: #666666;
  font-size: 13px;
  border-radius: 16px;
  cursor: pointer;
}

.btn-secondary {
  height: 32px;
  padding: 0 16px;
  background-color: #ffffff;
  border: 1px solid #ff6b35;
  color: #ff6b35;
  font-size: 13px;
  border-radius: 16px;
  cursor: pointer;
}

.btn-primary {
  height: 32px;
  padding: 0 16px;
  background-color: #ff6b35;
  color: #ffffff;
  font-size: 13px;
  border-radius: 16px;
  cursor: pointer;
}
</style>
