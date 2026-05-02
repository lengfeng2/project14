<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { shopApi, productApi } from '@/api'
import { useCartStore } from '@/stores/cart'
import type { Shop, ProductCategory, Product, CartItem } from '@/types'
import NavBar from '@/components/common/NavBar.vue'
import Loading from '@/components/common/Loading.vue'
import Empty from '@/components/common/Empty.vue'

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()

const shopId = computed(() => Number(route.params.id))
const shop = ref<Shop | null>(null)
const categories = ref<ProductCategory[]>([])
const loading = ref(false)
const selectedCategoryIndex = ref(0)
const showSpecModal = ref(false)
const selectedProduct = ref<Product | null>(null)
const selectedSpecs = ref<Record<number, number>>({})
const selectedQuantity = ref(1)

const cartItems = computed(() => cartStore.getItemsByShopId(shopId.value))

const cartTotalCount = computed(() => {
  return cartItems.value.reduce((sum, item) => sum + item.quantity, 0)
})

const cartTotalPrice = computed(() => {
  return cartItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
})

const currentCategory = computed(() => {
  return categories.value[selectedCategoryIndex.value] || null
})

const selectCategory = (index: number) => {
  selectedCategoryIndex.value = index
}

const getProductCount = (productId: number) => {
  return cartItems.value
    .filter(item => item.productId === productId)
    .reduce((sum, item) => sum + item.quantity, 0)
}

const openSpecModal = (product: Product) => {
  if (!product.hasSpec) {
    addToCart(product, {}, 1)
    return
  }
  selectedProduct.value = product
  selectedSpecs.value = {}
  selectedQuantity.value = 1
  if (product.specs && product.specs.length > 0) {
    product.specs.forEach(spec => {
      if (spec.options.length > 0) {
        selectedSpecs.value[spec.id] = spec.options[0].id
      }
    })
  }
  showSpecModal.value = true
}

const selectSpec = (specId: number, optionId: number) => {
  selectedSpecs.value[specId] = optionId
}

const isSpecSelected = (specId: number, optionId: number) => {
  return selectedSpecs.value[specId] === optionId
}

const getSelectedPrice = () => {
  if (!selectedProduct.value) return 0
  let price = selectedProduct.value.price
  if (selectedProduct.value.specs) {
    selectedProduct.value.specs.forEach(spec => {
      const selectedOptionId = selectedSpecs.value[spec.id]
      const option = spec.options.find(o => o.id === selectedOptionId)
      if (option) {
        price += option.price
      }
    })
  }
  return price
}

const getSpecText = () => {
  if (!selectedProduct.value || !selectedProduct.value.specs) return ''
  return selectedProduct.value.specs
    .map(spec => {
      const selectedOptionId = selectedSpecs.value[spec.id]
      const option = spec.options.find(o => o.id === selectedOptionId)
      return option ? option.name : ''
    })
    .filter(Boolean)
    .join(' + ')
}

const addToCart = (product: Product, specs: Record<number, number>, quantity: number) => {
  let specText = ''
  let specIds: number[] = []
  
  if (product.specs && Object.keys(specs).length > 0) {
    specText = product.specs
      .map(spec => {
        const optionId = specs[spec.id]
        const option = spec.options.find(o => o.id === optionId)
        return option ? option.name : ''
      })
      .filter(Boolean)
      .join(' + ')
    specIds = Object.values(specs)
  }

  let price = product.price
  if (product.specs) {
    product.specs.forEach(spec => {
      const optionId = specs[spec.id]
      const option = spec.options.find(o => o.id === optionId)
      if (option) {
        price += option.price
      }
    })
  }

  const cartItem: Omit<CartItem, 'id'> = {
    productId: product.id,
    productName: product.name,
    productImage: product.image,
    price,
    quantity,
    specs: specText || undefined,
    specIds: specIds.length > 0 ? specIds : undefined,
    shopId: shopId.value,
    shopName: shop.value?.name || ''
  }

  cartStore.addItem(cartItem)
  showSpecModal.value = false
}

const addQuantity = () => {
  selectedQuantity.value++
}

const reduceQuantity = () => {
  if (selectedQuantity.value > 1) {
    selectedQuantity.value--
  }
}

const goBack = () => {
  router.back()
}

const goToCart = () => {
  router.push('/cart')
}

const goToCheckout = () => {
  if (cartItems.value.length > 0) {
    localStorage.setItem('checkoutShopId', String(shopId.value))
    router.push('/checkout')
  }
}

onMounted(async () => {
  loading.value = true
  try {
    const [shopRes, categoriesRes] = await Promise.all([
      shopApi.getShopById(shopId.value),
      productApi.getProductCategories(shopId.value)
    ])
    
    if (shopRes.code === 200 && shopRes.data) {
      shop.value = shopRes.data
    }
    if (categoriesRes.code === 200) {
      categories.value = categoriesRes.data
    }
  } finally {
    loading.value = false
  }
})

watch(
  () => cartStore.items,
  () => {},
  { deep: true }
)
</script>

<template>
  <div class="shop-page">
    <NavBar :title="shop?.name || '商家详情'" @back="goBack" />

    <div v-if="loading" class="loading-wrapper">
      <Loading size="large" />
    </div>

    <template v-else-if="shop">
      <div class="shop-header">
        <div class="shop-info">
          <img :src="shop.logo" :alt="shop.name" class="shop-logo" />
          <div class="shop-detail">
            <h1 class="shop-name">{{ shop.name }}</h1>
            <div class="shop-meta">
              <span class="rating">⭐ {{ shop.rating }}</span>
              <span class="sales">月售{{ shop.ratingCount }}</span>
              <span class="delivery-time">{{ shop.deliveryTime }}</span>
            </div>
            <div class="shop-fees">
              <span>起送¥{{ shop.minOrderAmount }}</span>
              <span>配送费¥{{ shop.deliveryFee }}</span>
            </div>
          </div>
        </div>
        <div v-if="shop.promotion" class="shop-promotion">
          <span class="promotion-tag">优惠</span>
          <span class="promotion-text">{{ shop.promotion }}</span>
        </div>
      </div>

      <div class="shop-content">
        <div class="category-sidebar">
          <div
            v-for="(category, index) in categories"
            :key="category.id"
            class="category-item"
            :class="{ active: selectedCategoryIndex === index }"
            @click="selectCategory(index)"
          >
            {{ category.name }}
            <span v-if="getProductCountByCategory(category)" class="category-badge">
              {{ getProductCountByCategory(category) }}
            </span>
          </div>
        </div>

        <div class="product-list">
          <div v-if="currentCategory" class="category-title">
            {{ currentCategory.name }}
          </div>
          
          <div
            v-for="product in currentCategory?.products"
            :key="product.id"
            class="product-item"
          >
            <img :src="product.image" :alt="product.name" class="product-image" />
            <div class="product-info">
              <h3 class="product-name">{{ product.name }}</h3>
              <p class="product-desc" v-if="product.description">
                {{ product.description }}
              </p>
              <div class="product-sales" v-if="product.sales > 0">
                月售{{ product.sales }}
              </div>
              <div class="product-price">
                <span class="current-price">¥{{ product.price }}</span>
                <span v-if="product.originalPrice > product.price" class="original-price">
                  ¥{{ product.originalPrice }}
                </span>
              </div>
            </div>
            <div class="product-action">
              <div class="quantity-control" v-if="getProductCount(product.id) > 0">
                <button class="btn-minus" @click="updateProductQuantity(product, -1)">
                  −
                </button>
                <span class="quantity">{{ getProductCount(product.id) }}</span>
              </div>
              <button class="btn-add" @click="openSpecModal(product)">
                +
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="shop-footer" v-if="cartTotalCount > 0">
        <div class="cart-icon" @click="goToCart">
          <span class="icon">🛒</span>
          <span v-if="cartTotalCount > 0" class="cart-badge">
            {{ cartTotalCount > 99 ? '99+' : cartTotalCount }}
          </span>
        </div>
        <div class="cart-info">
          <div class="cart-total">
            ¥{{ cartTotalPrice.toFixed(2) }}
          </div>
          <div class="cart-delivery" v-if="cartTotalPrice < shop.minOrderAmount">
            还差¥{{ (shop.minOrderAmount - cartTotalPrice).toFixed(2) }}起送
          </div>
        </div>
        <button
          class="btn-checkout"
          :class="{ disabled: cartTotalPrice < shop.minOrderAmount }"
          @click="goToCheckout"
        >
          {{ cartTotalPrice >= shop.minOrderAmount ? '去结算' : '¥' + shop.minOrderAmount + '起送' }}
        </button>
      </div>
    </template>

    <div v-else class="empty-wrapper">
      <Empty text="商家不存在" showButton buttonText="返回首页" @click="() => router.push('/')" />
    </div>

    <div v-if="showSpecModal && selectedProduct" class="spec-modal-overlay" @click.self="showSpecModal = false">
      <div class="spec-modal">
        <div class="spec-header">
          <img :src="selectedProduct.image" :alt="selectedProduct.name" class="spec-image" />
          <div class="spec-header-info">
            <h3 class="spec-product-name">{{ selectedProduct.name }}</h3>
            <p class="spec-product-desc" v-if="selectedProduct.description">
              {{ selectedProduct.description }}
            </p>
            <div class="spec-product-price">
              ¥{{ getSelectedPrice().toFixed(2) }}
            </div>
          </div>
          <button class="spec-close" @click="showSpecModal = false">✕</button>
        </div>

        <div class="spec-content">
          <div
            v-for="spec in selectedProduct.specs"
            :key="spec.id"
            class="spec-group"
          >
            <h4 class="spec-group-title">{{ spec.name }}</h4>
            <div class="spec-options">
              <div
                v-for="option in spec.options"
                :key="option.id"
                class="spec-option"
                :class="{ selected: isSpecSelected(spec.id, option.id) }"
                @click="selectSpec(spec.id, option.id)"
              >
                <span class="option-name">{{ option.name }}</span>
                <span v-if="option.price > 0" class="option-price">
                  +¥{{ option.price }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div class="spec-footer">
          <div class="spec-quantity">
            <span class="quantity-label">数量</span>
            <div class="quantity-control">
              <button class="btn-minus" @click="reduceQuantity" :disabled="selectedQuantity <= 1">
                −
              </button>
              <span class="quantity">{{ selectedQuantity }}</span>
              <button class="btn-add" @click="addQuantity">
                +
              </button>
            </div>
          </div>
          <button
            class="btn-confirm"
            @click="addToCart(selectedProduct, selectedSpecs, selectedQuantity)"
          >
            加入购物车
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
function getProductCountByCategory(category: ProductCategory) {
  return category.products.reduce((sum, product) => sum + getProductCount(product.id), 0)
}

function updateProductQuantity(product: Product, delta: number) {
  const existingItems = cartItems.value.filter(item => item.productId === product.id)
  if (existingItems.length > 0) {
    const item = existingItems[0]
    const newQuantity = item.quantity + delta
    if (newQuantity <= 0) {
      cartStore.removeItem(item.id)
    } else {
      cartStore.updateQuantity(item.id, newQuantity)
    }
  }
}
</script>

<style scoped>
.shop-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-top: 44px;
  padding-top: calc(44px + env(safe-area-inset-top));
  padding-bottom: 60px;
}

.loading-wrapper,
.empty-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px 0;
}

.shop-header {
  background-color: #ffffff;
  padding: 16px;
  margin-bottom: 8px;
}

.shop-info {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.shop-logo {
  width: 64px;
  height: 64px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
}

.shop-detail {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.shop-name {
  font-size: 18px;
  font-weight: 500;
  color: #333333;
  margin: 0;
}

.shop-meta {
  display: flex;
  gap: 12px;
  font-size: 13px;
  color: #666666;
}

.rating {
  color: #ff6b35;
  font-weight: 500;
}

.shop-fees {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #999999;
}

.shop-promotion {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.promotion-tag {
  padding: 2px 6px;
  background-color: #ff6b35;
  color: #ffffff;
  font-size: 11px;
  border-radius: 4px;
}

.promotion-text {
  font-size: 13px;
  color: #666666;
}

.shop-content {
  display: flex;
  background-color: #ffffff;
  min-height: calc(100vh - 200px);
}

.category-sidebar {
  width: 90px;
  background-color: #f8f8f8;
  flex-shrink: 0;
}

.category-item {
  padding: 16px 8px;
  font-size: 13px;
  color: #666666;
  text-align: center;
  cursor: pointer;
  position: relative;
  border-left: 3px solid transparent;
}

.category-item.active {
  background-color: #ffffff;
  color: #333333;
  font-weight: 500;
  border-left-color: #ff6b35;
}

.category-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  background-color: #ff6b35;
  color: #ffffff;
  font-size: 10px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.product-list {
  flex: 1;
  padding: 0 12px;
  overflow-y: auto;
}

.category-title {
  padding: 12px 0;
  font-size: 14px;
  font-weight: 500;
  color: #333333;
  border-bottom: 1px solid #f0f0f0;
  position: sticky;
  top: 0;
  background-color: #ffffff;
  z-index: 10;
}

.product-item {
  display: flex;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
  gap: 12px;
}

.product-item:last-child {
  border-bottom: none;
}

.product-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
}

.product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.product-name {
  font-size: 15px;
  font-weight: 500;
  color: #333333;
  margin: 0;
}

.product-desc {
  font-size: 12px;
  color: #999999;
  margin: 4px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.product-sales {
  font-size: 11px;
  color: #999999;
}

.product-price {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.current-price {
  font-size: 16px;
  font-weight: 500;
  color: #ff6b35;
}

.original-price {
  font-size: 12px;
  color: #999999;
  text-decoration: line-through;
}

.product-action {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: flex-end;
  gap: 8px;
}

.quantity-control {
  display: flex;
  align-items: center;
  gap: 8px;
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

.btn-minus:disabled {
  opacity: 0.5;
  cursor: not-allowed;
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

.btn-add:active {
  opacity: 0.8;
}

.shop-footer {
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
  padding: 0 16px;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
  z-index: 100;
  padding-bottom: env(safe-area-inset-bottom);
}

.cart-icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background-color: #333333;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
  flex-shrink: 0;
}

.cart-icon .icon {
  font-size: 22px;
}

.cart-badge {
  position: absolute;
  top: -2px;
  right: -2px;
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

.cart-info {
  flex: 1;
  margin-left: 12px;
}

.cart-total {
  font-size: 18px;
  font-weight: 500;
  color: #333333;
}

.cart-delivery {
  font-size: 11px;
  color: #999999;
  margin-top: 2px;
}

.btn-checkout {
  height: 40px;
  padding: 0 28px;
  background-color: #ff6b35;
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  border-radius: 20px;
  cursor: pointer;
  flex-shrink: 0;
}

.btn-checkout.disabled {
  background-color: #cccccc;
  cursor: not-allowed;
}

.spec-modal-overlay {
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

.spec-modal {
  width: 100%;
  max-height: 70vh;
  background-color: #ffffff;
  border-radius: 16px 16px 0 0;
  display: flex;
  flex-direction: column;
}

.spec-header {
  display: flex;
  padding: 16px;
  gap: 12px;
  border-bottom: 1px solid #f0f0f0;
  position: relative;
}

.spec-image {
  width: 90px;
  height: 90px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
}

.spec-header-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.spec-product-name {
  font-size: 16px;
  font-weight: 500;
  color: #333333;
  margin: 0;
}

.spec-product-desc {
  font-size: 12px;
  color: #999999;
  margin: 4px 0;
}

.spec-product-price {
  font-size: 18px;
  font-weight: 500;
  color: #ff6b35;
}

.spec-close {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background-color: #f5f5f5;
  color: #666666;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}

.spec-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.spec-group {
  margin-bottom: 20px;
}

.spec-group:last-child {
  margin-bottom: 0;
}

.spec-group-title {
  font-size: 14px;
  font-weight: 500;
  color: #333333;
  margin: 0 0 12px 0;
}

.spec-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.spec-option {
  padding: 8px 16px;
  background-color: #f5f5f5;
  border-radius: 4px;
  font-size: 13px;
  color: #333333;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
}

.spec-option.selected {
  background-color: #fff0e6;
  color: #ff6b35;
  border: 1px solid #ff6b35;
}

.option-price {
  font-size: 12px;
  color: #ff6b35;
}

.spec-footer {
  padding: 16px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.spec-quantity {
  display: flex;
  align-items: center;
  gap: 12px;
}

.quantity-label {
  font-size: 14px;
  color: #333333;
}

.btn-confirm {
  height: 40px;
  padding: 0 32px;
  background-color: #ff6b35;
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  border-radius: 20px;
  cursor: pointer;
}

.btn-confirm:active {
  opacity: 0.8;
}
</style>
