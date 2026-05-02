<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import type { CartItem } from '@/types'
import Empty from '@/components/common/Empty.vue'

const router = useRouter()
const cartStore = useCartStore()

const items = computed(() => cartStore.items)
const selectedItems = ref<Set<number>>(new Set())

const allSelected = computed(() => {
  if (items.value.length === 0) return false
  return items.value.every(item => selectedItems.value.has(item.id))
})

const selectedItemList = computed(() => {
  return items.value.filter(item => selectedItems.value.has(item.id))
})

const totalCount = computed(() => {
  return selectedItemList.value.reduce((sum, item) => sum + item.quantity, 0)
})

const totalPrice = computed(() => {
  return selectedItemList.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
})

const toggleSelectAll = () => {
  if (allSelected.value) {
    selectedItems.value.clear()
  } else {
    selectedItems.value = new Set(items.value.map(item => item.id))
  }
}

const toggleSelectItem = (itemId: number) => {
  if (selectedItems.value.has(itemId)) {
    selectedItems.value.delete(itemId)
  } else {
    selectedItems.value.add(itemId)
  }
}

const updateQuantity = (item: CartItem, delta: number) => {
  const newQuantity = item.quantity + delta
  if (newQuantity <= 0) {
    cartStore.removeItem(item.id)
    selectedItems.value.delete(item.id)
  } else {
    cartStore.updateQuantity(item.id, newQuantity)
  }
}

const removeItem = (itemId: number) => {
  cartStore.removeItem(itemId)
  selectedItems.value.delete(itemId)
}

const goToShop = (shopId: number) => {
  router.push(`/shop/${shopId}`)
}

const goToCheckout = () => {
  if (selectedItemList.value.length > 0) {
    const shopIds = new Set(selectedItemList.value.map(item => item.shopId))
    if (shopIds.size > 1) {
      alert('暂不支持跨商家结算，请选择同一商家的商品')
      return
    }
    const shopId = shopIds.values().next().value
    localStorage.setItem('checkoutShopId', String(shopId))
    router.push('/checkout')
  }
}

const goToShopList = () => {
  router.push('/home')
}

onMounted(() => {
  cartStore.fetchCartItems()
})

watch(
  () => items.value,
  (newItems) => {
    const existingIds = new Set(newItems.map(item => item.id))
    selectedItems.value.forEach(id => {
      if (!existingIds.has(id)) {
        selectedItems.value.delete(id)
      }
    })
  },
  { deep: true }
)
</script>

<template>
  <div class="cart-page">
    <div class="page-header">
      <h1 class="page-title">购物车</h1>
    </div>

    <div v-if="items.length === 0" class="empty-wrapper">
      <Empty
        icon="🛒"
        text="购物车是空的"
        show-button
        button-text="去逛逛"
        @click="goToShopList"
      />
    </div>

    <template v-else>
      <div class="cart-list">
        <div
          v-for="item in items"
          :key="item.id"
          class="cart-item"
        >
          <div class="item-checkbox" @click="toggleSelectItem(item.id)">
            <div class="checkbox" :class="{ checked: selectedItems.has(item.id) }">
              <span v-if="selectedItems.has(item.id)" class="checkmark">✓</span>
            </div>
          </div>
          <img :src="item.productImage" :alt="item.productName" class="item-image" />
          <div class="item-info">
            <div class="item-header">
              <h3 class="item-name">{{ item.productName }}</h3>
              <button class="btn-remove" @click="removeItem(item.id)">🗑️</button>
            </div>
            <p v-if="item.specs" class="item-specs">{{ item.specs }}</p>
            <div class="item-bottom">
              <span class="item-price">¥{{ item.price.toFixed(2) }}</span>
              <div class="quantity-control">
                <button class="btn-minus" @click="updateQuantity(item, -1)">
                  −
                </button>
                <span class="quantity">{{ item.quantity }}</span>
                <button class="btn-add" @click="updateQuantity(item, 1)">
                  +
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="cart-footer">
        <div class="select-all" @click="toggleSelectAll">
          <div class="checkbox" :class="{ checked: allSelected }">
            <span v-if="allSelected" class="checkmark">✓</span>
          </div>
          <span class="select-text">全选</span>
        </div>
        <div class="footer-right">
          <div class="total-info">
            <span class="total-label">合计：</span>
            <span class="total-price">¥{{ totalPrice.toFixed(2) }}</span>
          </div>
          <button
            class="btn-checkout"
            :class="{ disabled: selectedItemList.length === 0 }"
            @click="goToCheckout"
          >
            结算({{ totalCount }})
          </button>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.cart-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 80px;
  padding-top: env(safe-area-inset-top);
}

.page-header {
  padding: 16px;
  background-color: #ffffff;
}

.page-title {
  font-size: 20px;
  font-weight: 500;
  color: #333333;
  margin: 0;
}

.empty-wrapper {
  padding: 80px 0;
}

.cart-list {
  background-color: #ffffff;
  margin-top: 8px;
}

.cart-item {
  display: flex;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
  gap: 12px;
}

.cart-item:last-child {
  border-bottom: none;
}

.item-checkbox {
  cursor: pointer;
}

.checkbox {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 1px solid #cccccc;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #ffffff;
}

.checkbox.checked {
  background-color: #ff6b35;
  border-color: #ff6b35;
}

.checkmark {
  color: #ffffff;
  font-size: 12px;
  font-weight: bold;
}

.item-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
}

.item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.item-name {
  font-size: 15px;
  font-weight: 500;
  color: #333333;
  margin: 0;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-right: 12px;
}

.btn-remove {
  font-size: 16px;
  cursor: pointer;
  padding: 4px;
  flex-shrink: 0;
}

.item-specs {
  font-size: 12px;
  color: #999999;
  margin: 0;
}

.item-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.item-price {
  font-size: 16px;
  font-weight: 500;
  color: #ff6b35;
}

.quantity-control {
  display: flex;
  align-items: center;
  gap: 12px;
}

.btn-minus {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: #ffffff;
  border: 1px solid #e0e0e0;
  color: #ff6b35;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  line-height: 1;
}

.quantity {
  font-size: 14px;
  font-weight: 500;
  color: #333333;
  min-width: 20px;
  text-align: center;
}

.btn-add {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background-color: #ff6b35;
  color: #ffffff;
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  line-height: 1;
}

.cart-footer {
  position: fixed;
  bottom: 60px;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 750px;
  height: 56px;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
  z-index: 99;
  padding-bottom: env(safe-area-inset-bottom);
}

.select-all {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.select-text {
  font-size: 14px;
  color: #333333;
}

.footer-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.total-info {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.total-label {
  font-size: 14px;
  color: #333333;
}

.total-price {
  font-size: 18px;
  font-weight: 500;
  color: #ff6b35;
}

.btn-checkout {
  height: 40px;
  padding: 0 24px;
  background-color: #ff6b35;
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  border-radius: 20px;
  cursor: pointer;
}

.btn-checkout.disabled {
  background-color: #cccccc;
  cursor: not-allowed;
}
</style>
