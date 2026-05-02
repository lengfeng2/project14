<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { orderApi } from '@/api'
import { useCartStore } from '@/stores/cart'
import type { Order, OrderItem } from '@/types'
import NavBar from '@/components/common/NavBar.vue'
import Loading from '@/components/common/Loading.vue'

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()

const orderId = computed(() => Number(route.params.id))
const order = ref<Order | null>(null)
const loading = ref(false)
const cancelling = ref(false)
const paying = ref(false)
const confirming = ref(false)

const goToShop = async () => {
  if (!order.value) return
  
  cartStore.clearShopCart(order.value.shopId)
  
  for (const item of order.value.items) {
    await cartStore.addItem({
      productId: item.productId,
      productName: item.productName,
      productImage: item.productImage,
      price: item.price,
      quantity: item.quantity,
      specs: item.specs,
      shopId: order.value.shopId,
      shopName: order.value.shopName
    })
  }
  
  router.push(`/shop/${order.value.shopId}`)
}

const cancelOrder = async () => {
  if (!order.value) return
  const confirmed = confirm('确定要取消订单吗？')
  if (confirmed) {
    cancelling.value = true
    try {
      const res = await orderApi.cancelOrder(order.value.id)
      if (res.code === 200 && res.data) {
        order.value.status = 'cancelled'
        order.value.statusText = '已取消'
      }
    } finally {
      cancelling.value = false
    }
  }
}

const payOrder = async () => {
  if (!order.value) return
  paying.value = true
  try {
    const res = await orderApi.payOrder(order.value.id)
    if (res.code === 200 && res.data) {
      order.value.status = 'paid'
      order.value.statusText = '待接单'
    }
  } finally {
    paying.value = false
  }
}

const confirmOrder = async () => {
  if (!order.value) return
  const confirmed = confirm('确定要确认收货吗？')
  if (confirmed) {
    confirming.value = true
    try {
      const res = await orderApi.confirmOrder(order.value.id)
      if (res.code === 200 && res.data) {
        order.value.status = 'completed'
        order.value.statusText = '已完成'
      }
    } finally {
      confirming.value = false
    }
  }
}

const goBack = () => {
  router.back()
}

onMounted(async () => {
  loading.value = true
  try {
    const res = await orderApi.getOrderById(orderId.value)
    if (res.code === 200 && res.data) {
      order.value = res.data
    }
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="order-detail-page">
    <NavBar title="订单详情" @back="goBack" />

    <div v-if="loading" class="loading-wrapper">
      <Loading size="large" />
    </div>

    <template v-else-if="order">
      <div class="status-section">
        <div class="status-icon" :class="order.status">
          <span>{{ order.status === 'cancelled' ? '❌' : order.status === 'completed' ? '✅' : '📦' }}</span>
        </div>
        <div class="status-info">
          <h2 class="status-text">{{ order.statusText }}</h2>
          <p class="status-desc" v-if="order.status === 'shipping'">
            骑手正在配送中，请耐心等待
          </p>
          <p class="status-desc" v-else-if="order.status === 'completed'">
            订单已完成，感谢您的订购
          </p>
          <p class="status-desc" v-else-if="order.status === 'cancelled'">
            订单已取消
          </p>
          <p class="status-desc" v-else>
            商家正在准备您的订单
          </p>
        </div>
      </div>

      <div class="address-section">
        <div class="address-icon">📍</div>
        <div class="address-info">
          <div class="address-header">
            <span class="address-name">{{ order.address.name }}</span>
            <span class="address-phone">{{ order.address.phone }}</span>
          </div>
          <p class="address-detail">
            {{ order.address.province }}{{ order.address.city }}{{ order.address.district }}{{ order.address.detail }}
          </p>
        </div>
      </div>

      <div class="shop-section">
        <div class="shop-header" @click="goToShop">
          <img :src="order.shopLogo" :alt="order.shopName" class="shop-logo" />
          <span class="shop-name">{{ order.shopName }}</span>
          <span class="shop-arrow">›</span>
        </div>

        <div class="items-list">
          <div
            v-for="item in order.items"
            :key="item.id"
            class="order-item"
          >
            <img :src="item.productImage" :alt="item.productName" class="item-image" />
            <div class="item-info">
              <p class="item-name">{{ item.productName }}</p>
              <p v-if="item.specs" class="item-specs">{{ item.specs }}</p>
            </div>
            <div class="item-price">
              <span>¥{{ item.price.toFixed(2) }}</span>
              <span class="item-count">x{{ item.quantity }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="info-section">
        <div v-if="order.remark" class="info-row">
          <span class="info-label">备注</span>
          <span class="info-value">{{ order.remark }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">订单编号</span>
          <span class="info-value">{{ order.orderNo }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">下单时间</span>
          <span class="info-value">{{ order.createTime }}</span>
        </div>
      </div>

      <div class="summary-section">
        <div class="summary-row">
          <span class="summary-label">商品小计</span>
          <span class="summary-value">¥{{ order.totalAmount.toFixed(2) }}</span>
        </div>
        <div class="summary-row">
          <span class="summary-label">配送费</span>
          <span class="summary-value">¥{{ order.deliveryFee.toFixed(2) }}</span>
        </div>
        <div v-if="order.discountAmount > 0" class="summary-row">
          <span class="summary-label">优惠</span>
          <span class="summary-value discount">-¥{{ order.discountAmount.toFixed(2) }}</span>
        </div>
        <div class="summary-row total">
          <span class="summary-label">实付金额</span>
          <span class="summary-value">¥{{ order.payAmount.toFixed(2) }}</span>
        </div>
      </div>

      <div v-if="order.status === 'pending' || order.status === 'shipping' || order.status === 'completed'" class="action-section">
        <button
          v-if="order.status === 'pending'"
          class="btn-cancel"
          :disabled="cancelling"
          @click="cancelOrder"
        >
          {{ cancelling ? '取消中...' : '取消订单' }}
        </button>
        <button
          v-if="order.status === 'pending'"
          class="btn-primary"
          :disabled="paying"
          @click="payOrder"
        >
          {{ paying ? '支付中...' : '去支付' }}
        </button>
        <button
          v-if="order.status === 'shipping'"
          class="btn-primary"
          :disabled="confirming"
          @click="confirmOrder"
        >
          {{ confirming ? '确认中...' : '确认收货' }}
        </button>
        <button
          v-if="order.status === 'completed'"
          class="btn-secondary"
          @click="goToShop"
        >
          再来一单
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.order-detail-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-top: 44px;
  padding-top: calc(44px + env(safe-area-inset-top));
  padding-bottom: 20px;
}

.loading-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px 0;
}

.status-section {
  display: flex;
  align-items: center;
  padding: 24px 16px;
  background: linear-gradient(135deg, #ff6b35 0%, #ff8c5a 100%);
  gap: 16px;
}

.status-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
}

.status-info {
  flex: 1;
}

.status-text {
  font-size: 20px;
  font-weight: 500;
  color: #ffffff;
  margin: 0 0 4px 0;
}

.status-desc {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
  margin: 0;
}

.address-section {
  display: flex;
  align-items: center;
  padding: 16px;
  background-color: #ffffff;
  margin-top: 8px;
}

.address-icon {
  font-size: 24px;
  margin-right: 12px;
}

.address-info {
  flex: 1;
}

.address-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.address-name {
  font-size: 15px;
  font-weight: 500;
  color: #333333;
}

.address-phone {
  font-size: 14px;
  color: #666666;
}

.address-detail {
  font-size: 13px;
  color: #666666;
  margin: 0;
  line-height: 1.5;
}

.shop-section {
  margin-top: 8px;
  background-color: #ffffff;
}

.shop-header {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
}

.shop-logo {
  width: 28px;
  height: 28px;
  border-radius: 4px;
  object-fit: cover;
  margin-right: 8px;
}

.shop-name {
  flex: 1;
  font-size: 14px;
  font-weight: 500;
  color: #333333;
}

.shop-arrow {
  font-size: 14px;
  color: #cccccc;
}

.items-list {
  padding: 0 16px;
}

.order-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
  gap: 12px;
}

.order-item:last-child {
  border-bottom: none;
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

.info-section {
  margin-top: 8px;
  background-color: #ffffff;
  padding: 0 16px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  font-size: 13px;
  color: #999999;
}

.info-value {
  font-size: 13px;
  color: #333333;
}

.summary-section {
  margin-top: 8px;
  background-color: #ffffff;
  padding: 16px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.summary-row:last-child {
  margin-bottom: 0;
}

.summary-row.total {
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
  margin-top: 12px;
}

.summary-label {
  font-size: 14px;
  color: #666666;
}

.summary-row.total .summary-label {
  font-size: 15px;
  font-weight: 500;
  color: #333333;
}

.summary-value {
  font-size: 14px;
  color: #333333;
}

.summary-value.discount {
  color: #ff6b35;
}

.summary-row.total .summary-value {
  font-size: 18px;
  font-weight: 500;
  color: #ff6b35;
}

.action-section {
  margin-top: 16px;
  padding: 0 16px;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.btn-cancel {
  height: 36px;
  padding: 0 20px;
  background-color: #ffffff;
  border: 1px solid #dddddd;
  color: #666666;
  font-size: 14px;
  border-radius: 18px;
  cursor: pointer;
}

.btn-secondary {
  height: 36px;
  padding: 0 20px;
  background-color: #ffffff;
  border: 1px solid #ff6b35;
  color: #ff6b35;
  font-size: 14px;
  border-radius: 18px;
  cursor: pointer;
}

.btn-primary {
  height: 36px;
  padding: 0 20px;
  background-color: #ff6b35;
  color: #ffffff;
  font-size: 14px;
  border-radius: 18px;
  cursor: pointer;
  border: none;
}
</style>
