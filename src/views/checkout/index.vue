<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { useAddressStore } from '@/stores/address'
import { orderApi, couponApi, shopApi } from '@/api'
import type { CartItem, Address, Coupon, Shop } from '@/types'
import NavBar from '@/components/common/NavBar.vue'
import Loading from '@/components/common/Loading.vue'

const router = useRouter()
const cartStore = useCartStore()
const addressStore = useAddressStore()

const shopId = computed(() => {
  const saved = localStorage.getItem('checkoutShopId')
  return saved ? Number(saved) : 0
})

const shop = ref<Shop | null>(null)
const addresses = ref<Address[]>([])
const coupons = ref<Coupon[]>([])
const selectedAddress = ref<Address | null>(null)
const selectedCoupon = ref<Coupon | null>(null)
const remark = ref('')
const showAddressModal = ref(false)
const showCouponModal = ref(false)
const loading = ref(false)
const submitting = ref(false)

const cartItems = computed(() => cartStore.getItemsByShopId(shopId.value))

const totalAmount = computed(() => {
  return cartItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
})

const deliveryFee = computed(() => shop.value?.deliveryFee || 0)

const discountAmount = computed(() => {
  if (!selectedCoupon.value) return 0
  if (totalAmount.value >= selectedCoupon.value.minAmount) {
    return selectedCoupon.value.discount
  }
  return 0
})

const payAmount = computed(() => {
  return totalAmount.value - discountAmount.value + deliveryFee.value
})

const availableCoupons = computed(() => {
  return coupons.value.filter(coupon => {
    const isUnused = coupon.status === 'unused'
    const meetsMinAmount = totalAmount.value >= coupon.minAmount
    const isShopMatch = !coupon.shopId || coupon.shopId === shopId.value
    return isUnused && meetsMinAmount && isShopMatch
  })
})

const unavailableCoupons = computed(() => {
  return coupons.value.filter(coupon => {
    const isUnused = coupon.status === 'unused'
    const meetsMinAmount = totalAmount.value >= coupon.minAmount
    const isShopMatch = !coupon.shopId || coupon.shopId === shopId.value
    return isUnused && (!meetsMinAmount || !isShopMatch)
  })
})

const selectAddress = (address: Address) => {
  selectedAddress.value = address
  showAddressModal.value = false
}

const selectCoupon = (coupon: Coupon) => {
  selectedCoupon.value = coupon
  showCouponModal.value = false
}

const clearCoupon = () => {
  selectedCoupon.value = null
}

const goToAddress = () => {
  showAddressModal.value = true
}

const goToAddAddress = () => {
  showAddressModal.value = false
  router.push('/address/edit')
}

const goToShop = () => {
  if (shopId.value) {
    router.push(`/shop/${shopId.value}`)
  }
}

const submitOrder = async () => {
  if (!selectedAddress.value) {
    alert('请选择收货地址')
    return
  }
  
  if (cartItems.value.length === 0) {
    alert('购物车为空')
    return
  }
  
  submitting.value = true
  try {
    const res = await orderApi.createOrder({
      shopId: shopId.value,
      items: cartItems.value,
      addressId: selectedAddress.value.id,
      remark: remark.value,
      couponId: selectedCoupon.value?.id
    })
    
    if (res.code === 200) {
      cartStore.clearShopCart(shopId.value)
      localStorage.removeItem('checkoutShopId')
      router.replace(`/order/${res.data.id}`)
    }
  } catch (err) {
    alert('下单失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(async () => {
  if (cartItems.value.length === 0) {
    router.replace('/cart')
    return
  }
  
  loading.value = true
  try {
    const [shopRes, addressesRes, couponsRes] = await Promise.all([
      shopApi.getShopById(shopId.value),
      addressStore.fetchAddresses(),
      couponApi.getCoupons()
    ])
    
    if (shopRes.code === 200 && shopRes.data) {
      shop.value = shopRes.data
    }
    
    addresses.value = addressesRes
    coupons.value = couponsRes.code === 200 ? couponsRes.data : []
    
    if (addressStore.defaultAddress) {
      selectedAddress.value = addressStore.defaultAddress
    } else if (addresses.value.length > 0) {
      selectedAddress.value = addresses.value[0]
    }
  } finally {
    loading.value = false
  }
})

watch(
  () => addressStore.addresses,
  (newAddresses) => {
    addresses.value = newAddresses
  }
)
</script>

<template>
  <div class="checkout-page">
    <NavBar title="确认订单" @back="goBack" />

    <div v-if="loading" class="loading-wrapper">
      <Loading size="large" />
    </div>

    <template v-else>
      <div class="checkout-content">
        <div class="address-section" @click="goToAddress">
          <div class="address-icon">📍</div>
          <div class="address-info" v-if="selectedAddress">
            <div class="address-header">
              <span class="address-name">{{ selectedAddress.name }}</span>
              <span class="address-phone">{{ selectedAddress.phone }}</span>
              <span v-if="selectedAddress.isDefault" class="default-tag">默认</span>
            </div>
            <p class="address-detail">
              {{ selectedAddress.province }}{{ selectedAddress.city }}{{ selectedAddress.district }}{{ selectedAddress.detail }}
            </p>
          </div>
          <div class="address-empty" v-else>
            <span class="empty-text">请选择收货地址</span>
          </div>
          <span class="address-arrow">›</span>
        </div>

        <div class="shop-section">
          <div class="shop-header" @click="goToShop">
            <img :src="shop?.logo" :alt="shop?.name" class="shop-logo" />
            <span class="shop-name">{{ shop?.name }}</span>
            <span class="shop-arrow">›</span>
          </div>
          
          <div class="items-list">
            <div
              v-for="item in cartItems"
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

        <div class="remark-section">
          <div class="remark-header">
            <span class="remark-label">备注</span>
          </div>
          <input
            v-model="remark"
            type="text"
            placeholder="口味、偏好等要求（选填）"
            class="remark-input"
          />
        </div>

        <div class="coupon-section" @click="showCouponModal = true">
          <div class="coupon-left">
            <span class="coupon-label">优惠券</span>
          </div>
          <div class="coupon-right">
            <span v-if="selectedCoupon" class="coupon-selected">
              -¥{{ discountAmount.toFixed(2) }}
            </span>
            <span v-else-if="availableCoupons.length > 0" class="coupon-available">
              {{ availableCoupons.length }}张可用
            </span>
            <span v-else class="coupon-none">无可用</span>
            <span class="coupon-arrow">›</span>
          </div>
        </div>

        <div class="summary-section">
          <div class="summary-row">
            <span class="summary-label">商品小计</span>
            <span class="summary-value">¥{{ totalAmount.toFixed(2) }}</span>
          </div>
          <div class="summary-row">
            <span class="summary-label">配送费</span>
            <span class="summary-value">¥{{ deliveryFee.toFixed(2) }}</span>
          </div>
          <div v-if="discountAmount > 0" class="summary-row">
            <span class="summary-label">优惠券</span>
            <span class="summary-value discount">-¥{{ discountAmount.toFixed(2) }}</span>
          </div>
        </div>
      </div>

      <div class="checkout-footer">
        <div class="footer-left">
          <span class="total-label">合计：</span>
          <span class="total-price">¥{{ payAmount.toFixed(2) }}</span>
        </div>
        <button
          class="btn-submit"
          :disabled="submitting || !selectedAddress"
          @click="submitOrder"
        >
          <span v-if="submitting">提交中...</span>
          <span v-else>提交订单</span>
        </button>
      </div>
    </template>

    <div v-if="showAddressModal" class="modal-overlay" @click.self="showAddressModal = false">
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="modal-title">选择收货地址</h3>
          <button class="modal-close" @click="showAddressModal = false">✕</button>
        </div>
        <div class="modal-body">
          <div
            v-for="address in addresses"
            :key="address.id"
            class="address-option"
            :class="{ selected: selectedAddress?.id === address.id }"
            @click="selectAddress(address)"
          >
            <div class="address-option-info">
              <div class="address-option-header">
                <span class="address-option-name">{{ address.name }}</span>
                <span class="address-option-phone">{{ address.phone }}</span>
                <span v-if="address.isDefault" class="address-option-tag">默认</span>
              </div>
              <p class="address-option-detail">
                {{ address.province }}{{ address.city }}{{ address.district }}{{ address.detail }}
              </p>
            </div>
            <div class="address-option-check" v-if="selectedAddress?.id === address.id">
              ✓
            </div>
          </div>
          <div class="add-address-btn" @click="goToAddAddress">
            <span class="add-icon">+</span>
            <span>新增收货地址</span>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showCouponModal" class="modal-overlay" @click.self="showCouponModal = false">
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="modal-title">选择优惠券</h3>
          <button class="modal-close" @click="showCouponModal = false">✕</button>
        </div>
        <div class="modal-body">
          <div class="no-coupon-option" @click="clearCoupon">
            <div class="no-coupon-left">
              <span class="no-coupon-icon">🎫</span>
              <div class="no-coupon-info">
                <span class="no-coupon-name">不使用优惠券</span>
              </div>
            </div>
            <div class="no-coupon-check" v-if="!selectedCoupon">
              ✓
            </div>
          </div>

          <div v-if="availableCoupons.length > 0" class="coupon-group">
            <div class="coupon-group-title">可用优惠券</div>
            <div
              v-for="coupon in availableCoupons"
              :key="coupon.id"
              class="coupon-card available"
              :class="{ selected: selectedCoupon?.id === coupon.id }"
              @click="selectCoupon(coupon)"
            >
              <div class="coupon-card-left">
                <span class="coupon-value">¥{{ coupon.discount }}</span>
                <span class="coupon-condition">满{{ coupon.minAmount }}可用</span>
              </div>
              <div class="coupon-card-center">
                <span class="coupon-name">{{ coupon.name }}</span>
                <span class="coupon-valid">有效期至：{{ coupon.validEndTime.split(' ')[0] }}</span>
              </div>
              <div class="coupon-card-check" v-if="selectedCoupon?.id === coupon.id">
                ✓
              </div>
            </div>
          </div>

          <div v-if="unavailableCoupons.length > 0" class="coupon-group">
            <div class="coupon-group-title">不可用优惠券</div>
            <div
              v-for="coupon in unavailableCoupons"
              :key="coupon.id"
              class="coupon-card unavailable"
            >
              <div class="coupon-card-left">
                <span class="coupon-value">¥{{ coupon.discount }}</span>
                <span class="coupon-condition">满{{ coupon.minAmount }}可用</span>
              </div>
              <div class="coupon-card-center">
                <span class="coupon-name">{{ coupon.name }}</span>
                <span class="coupon-reason">
                  {{ coupon.minAmount > totalAmount ? `还差¥${(coupon.minAmount - totalAmount).toFixed(2)}可用` : '该商家不可用' }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.checkout-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-top: 44px;
  padding-top: calc(44px + env(safe-area-inset-top));
  padding-bottom: 70px;
}

.loading-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px 0;
}

.checkout-content {
  padding-bottom: 16px;
}

.address-section {
  display: flex;
  align-items: center;
  padding: 16px;
  background-color: #ffffff;
  cursor: pointer;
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

.default-tag {
  padding: 2px 6px;
  background-color: #ff6b35;
  color: #ffffff;
  font-size: 11px;
  border-radius: 4px;
}

.address-detail {
  font-size: 13px;
  color: #666666;
  margin: 0;
  line-height: 1.5;
}

.address-empty {
  flex: 1;
}

.empty-text {
  font-size: 14px;
  color: #999999;
}

.address-arrow {
  font-size: 16px;
  color: #cccccc;
  margin-left: 12px;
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

.remark-section {
  margin-top: 8px;
  background-color: #ffffff;
  padding: 16px;
}

.remark-header {
  margin-bottom: 12px;
}

.remark-label {
  font-size: 14px;
  font-weight: 500;
  color: #333333;
}

.remark-input {
  width: 100%;
  height: 40px;
  padding: 0 12px;
  background-color: #f5f5f5;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  color: #333333;
  box-sizing: border-box;
}

.remark-input::placeholder {
  color: #cccccc;
}

.coupon-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
  background-color: #ffffff;
  padding: 16px;
  cursor: pointer;
}

.coupon-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.coupon-label {
  font-size: 14px;
  color: #333333;
}

.coupon-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.coupon-selected {
  font-size: 14px;
  font-weight: 500;
  color: #ff6b35;
}

.coupon-available {
  font-size: 13px;
  color: #ff6b35;
}

.coupon-none {
  font-size: 13px;
  color: #999999;
}

.coupon-arrow {
  font-size: 14px;
  color: #cccccc;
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

.summary-label {
  font-size: 14px;
  color: #666666;
}

.summary-value {
  font-size: 14px;
  color: #333333;
}

.summary-value.discount {
  color: #ff6b35;
}

.checkout-footer {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 750px;
  height: 60px;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
  z-index: 100;
  padding-bottom: env(safe-area-inset-bottom);
}

.footer-left {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.total-label {
  font-size: 14px;
  color: #333333;
}

.total-price {
  font-size: 20px;
  font-weight: 500;
  color: #ff6b35;
}

.btn-submit {
  height: 44px;
  padding: 0 32px;
  background-color: #ff6b35;
  color: #ffffff;
  font-size: 15px;
  font-weight: 500;
  border-radius: 22px;
  cursor: pointer;
  border: none;
}

.btn-submit:disabled {
  background-color: #cccccc;
  cursor: not-allowed;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  z-index: 1000;
}

.modal-content {
  width: 100%;
  max-height: 70vh;
  background-color: #ffffff;
  border-radius: 16px 16px 0 0;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-title {
  font-size: 16px;
  font-weight: 500;
  color: #333333;
  margin: 0;
}

.modal-close {
  font-size: 18px;
  color: #999999;
  cursor: pointer;
  padding: 4px;
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.address-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background-color: #f5f5f5;
  border-radius: 8px;
  margin-bottom: 12px;
  cursor: pointer;
  border: 2px solid transparent;
}

.address-option.selected {
  border-color: #ff6b35;
  background-color: #fff0e6;
}

.address-option-info {
  flex: 1;
}

.address-option-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.address-option-name {
  font-size: 14px;
  font-weight: 500;
  color: #333333;
}

.address-option-phone {
  font-size: 13px;
  color: #666666;
}

.address-option-tag {
  padding: 2px 6px;
  background-color: #ff6b35;
  color: #ffffff;
  font-size: 11px;
  border-radius: 4px;
}

.address-option-detail {
  font-size: 12px;
  color: #666666;
  margin: 0;
}

.address-option-check {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: #ff6b35;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: bold;
}

.add-address-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 14px;
  border: 1px dashed #cccccc;
  border-radius: 8px;
  cursor: pointer;
  color: #666666;
  font-size: 14px;
}

.add-icon {
  font-size: 18px;
  color: #ff6b35;
}

.no-coupon-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background-color: #f5f5f5;
  border-radius: 8px;
  margin-bottom: 16px;
  cursor: pointer;
}

.no-coupon-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.no-coupon-icon {
  font-size: 24px;
}

.no-coupon-name {
  font-size: 14px;
  color: #333333;
}

.no-coupon-check {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: #ff6b35;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: bold;
}

.coupon-group {
  margin-bottom: 16px;
}

.coupon-group:last-child {
  margin-bottom: 0;
}

.coupon-group-title {
  font-size: 13px;
  color: #999999;
  margin-bottom: 12px;
}

.coupon-card {
  display: flex;
  align-items: center;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 12px;
  position: relative;
  overflow: hidden;
}

.coupon-card.available {
  background: linear-gradient(135deg, #fff0e6 0%, #ffffff 100%);
  border: 1px solid #ffccbb;
  cursor: pointer;
}

.coupon-card.available.selected {
  border-color: #ff6b35;
}

.coupon-card.unavailable {
  background-color: #f5f5f5;
  opacity: 0.6;
}

.coupon-card-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-right: 16px;
  border-right: 1px dashed #cccccc;
}

.coupon-value {
  font-size: 24px;
  font-weight: bold;
  color: #ff6b35;
}

.coupon-condition {
  font-size: 11px;
  color: #999999;
  margin-top: 4px;
}

.coupon-card-center {
  flex: 1;
  padding-left: 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.coupon-name {
  font-size: 14px;
  color: #333333;
}

.coupon-valid {
  font-size: 11px;
  color: #999999;
}

.coupon-reason {
  font-size: 11px;
  color: #ff6b35;
}

.coupon-card-check {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: #ff6b35;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: bold;
}
</style>
