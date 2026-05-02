<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { categoryApi, shopApi, cityApi } from '@/api'
import { useCityStore } from '@/stores/city'
import type { Category, Shop, City } from '@/types'
import Loading from '@/components/common/Loading.vue'
import Empty from '@/components/common/Empty.vue'
import ShopCard from '@/components/common/ShopCard.vue'

const router = useRouter()
const cityStore = useCityStore()

const categories = ref<Category[]>([])
const shops = ref<Shop[]>([])
const hotCities = ref<City[]>([])
const currentCity = computed(() => cityStore.currentCity)
const loading = ref(false)
const loadingMore = ref(false)
const hasMore = ref(true)
const page = ref(1)
const pageSize = ref(10)
const keyword = ref('')
const selectedCategory = ref<number | null>(null)
const searchFocused = ref(false)

const filteredShops = computed(() => {
  let result = shops.value
  if (keyword.value) {
    result = result.filter(
      shop => shop.name.includes(keyword.value) || 
              shop.tags.some(tag => tag.includes(keyword.value!))
    )
  }
  return result
})

const goToSearch = () => {
  router.push('/search')
}

const goToCity = () => {
  router.push('/city')
}

const selectCategory = (categoryId: number | null) => {
  selectedCategory.value = categoryId
  page.value = 1
  shops.value = []
  fetchShops()
}

const fetchCategories = async () => {
  const res = await categoryApi.getCategories()
  if (res.code === 200) {
    categories.value = res.data
  }
}

const fetchHotCities = async () => {
  const res = await cityApi.getHotCities()
  if (res.code === 200) {
    hotCities.value = res.data
  }
}

const fetchShops = async () => {
  if (page.value === 1) {
    loading.value = true
  } else {
    loadingMore.value = true
  }
  
  try {
    const res = await shopApi.getShops({
      categoryId: selectedCategory.value || undefined,
      keyword: keyword.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    })
    
    if (res.code === 200) {
      if (page.value === 1) {
        shops.value = res.data.list
      } else {
        shops.value = [...shops.value, ...res.data.list]
      }
      hasMore.value = res.data.list.length === pageSize.value
    }
  } finally {
    loading.value = false
    loadingMore.value = false
  }
}

const loadMore = () => {
  if (!loadingMore.value && hasMore.value) {
    page.value++
    fetchShops()
  }
}

watch(
  () => currentCity.value.id,
  () => {
    page.value = 1
    shops.value = []
    selectedCategory.value = null
    fetchShops()
  }
)

onMounted(() => {
  fetchCategories()
  fetchHotCities()
  fetchShops()
})
</script>

<template>
  <div class="home-page">
    <div class="home-header">
      <div class="location-bar" @click="goToCity">
        <span class="location-icon">📍</span>
        <span class="location-text">{{ currentCity.name }}</span>
        <span class="location-arrow">▼</span>
      </div>
      <div class="search-bar" @click="goToSearch">
        <span class="search-icon">🔍</span>
        <span class="search-placeholder">搜索商家、商品</span>
      </div>
    </div>

    <div class="category-section">
      <div class="category-list">
        <div
          class="category-item"
          :class="{ active: selectedCategory === null }"
          @click="selectCategory(null)"
        >
          <div class="category-icon">🏠</div>
          <span class="category-name">全部</span>
        </div>
        <div
          v-for="category in categories"
          :key="category.id"
          class="category-item"
          :class="{ active: selectedCategory === category.id }"
          @click="selectCategory(category.id)"
        >
          <div class="category-icon">{{ category.icon }}</div>
          <span class="category-name">{{ category.name }}</span>
        </div>
      </div>
    </div>

    <div class="shop-section">
      <div class="section-header">
        <span class="section-title">附近商家</span>
      </div>

      <div v-if="loading" class="loading-wrapper">
        <Loading size="large" />
      </div>

      <div v-else-if="filteredShops.length === 0" class="empty-wrapper">
        <Empty text="暂无商家" showButton buttonText="去其他分类看看" />
      </div>

      <div v-else class="shop-list">
        <div
          v-for="shop in filteredShops"
          :key="shop.id"
          class="shop-item-wrapper"
        >
          <ShopCard :shop="shop" />
        </div>

        <div v-if="loadingMore" class="loading-more">
          <Loading size="small" />
        </div>

        <div v-else-if="!hasMore && shops.length > 0" class="no-more">
          没有更多了
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 80px;
  padding-top: env(safe-area-inset-top);
}

.home-header {
  position: sticky;
  top: 0;
  z-index: 50;
  background-color: #ffffff;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.location-bar {
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  flex-shrink: 0;
}

.location-icon {
  font-size: 16px;
}

.location-text {
  font-size: 14px;
  font-weight: 500;
  color: #333333;
}

.location-arrow {
  font-size: 10px;
  color: #999999;
}

.search-bar {
  flex: 1;
  height: 36px;
  background-color: #f5f5f5;
  border-radius: 18px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.search-bar:active {
  background-color: #eeeeee;
}

.search-icon {
  font-size: 16px;
  margin-right: 8px;
}

.search-placeholder {
  font-size: 14px;
  color: #999999;
}

.category-section {
  background-color: #ffffff;
  padding: 16px 0;
  margin-bottom: 8px;
}

.category-list {
  display: flex;
  overflow-x: auto;
  padding: 0 16px;
  gap: 8px;
  scrollbar-width: none;
}

.category-list::-webkit-scrollbar {
  display: none;
}

.category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 64px;
  padding: 8px 4px;
  cursor: pointer;
  border-radius: 8px;
  transition: background-color 0.2s;
}

.category-item:active {
  background-color: #f5f5f5;
}

.category-item.active {
  background-color: #fff0e6;
}

.category-icon {
  font-size: 28px;
  margin-bottom: 4px;
}

.category-name {
  font-size: 12px;
  color: #666666;
  white-space: nowrap;
}

.category-item.active .category-name {
  color: #ff6b35;
  font-weight: 500;
}

.shop-section {
  background-color: #ffffff;
  min-height: calc(100vh - 300px);
}

.section-header {
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.section-title {
  font-size: 16px;
  font-weight: 500;
  color: #333333;
}

.loading-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px 0;
}

.empty-wrapper {
  padding: 40px 0;
}

.shop-list {
  padding-bottom: 16px;
}

.shop-item-wrapper {
  border-bottom: 1px solid #f0f0f0;
}

.shop-item-wrapper:last-child {
  border-bottom: none;
}

.loading-more {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px 0;
}

.no-more {
  text-align: center;
  padding: 20px 0;
  font-size: 12px;
  color: #999999;
}
</style>
