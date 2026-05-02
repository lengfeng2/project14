<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { shopApi } from '@/api'
import type { Shop } from '@/types'
import NavBar from '@/components/common/NavBar.vue'
import Loading from '@/components/common/Loading.vue'
import Empty from '@/components/common/Empty.vue'
import ShopCard from '@/components/common/ShopCard.vue'

const router = useRouter()

const keyword = ref('')
const shops = ref<Shop[]>([])
const loading = ref(false)
const historyKeywords = ref<string[]>([])
const hotKeywords = ref<string[]>(['汉堡', '奶茶', '火锅', '炸鸡', '咖啡', '披萨'])

const showHistory = computed(() => !keyword.value && historyKeywords.value.length > 0)
const showHot = computed(() => !keyword.value && hotKeywords.value.length > 0)
const showResults = computed(() => keyword.value.length > 0)

const search = async () => {
  if (!keyword.value.trim()) return
  
  loading.value = true
  try {
    const res = await shopApi.getShops({ keyword: keyword.value })
    if (res.code === 200) {
      shops.value = res.data.list
      if (keyword.value && !historyKeywords.value.includes(keyword.value)) {
        historyKeywords.value.unshift(keyword.value)
        if (historyKeywords.value.length > 10) {
          historyKeywords.value.pop()
        }
        localStorage.setItem('searchHistory', JSON.stringify(historyKeywords.value))
      }
    }
  } finally {
    loading.value = false
  }
}

const selectKeyword = (word: string) => {
  keyword.value = word
  search()
}

const clearHistory = () => {
  historyKeywords.value = []
  localStorage.removeItem('searchHistory')
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  const savedHistory = localStorage.getItem('searchHistory')
  if (savedHistory) {
    historyKeywords.value = JSON.parse(savedHistory)
  }
})
</script>

<template>
  <div class="search-page">
    <NavBar title="搜索" @back="goBack">
      <template #right>
        <button v-if="keyword" class="search-btn" @click="search">搜索</button>
      </template>
    </NavBar>

    <div class="search-content">
      <div class="search-input-wrapper">
        <span class="search-icon">🔍</span>
        <input
          v-model="keyword"
          type="text"
          placeholder="搜索商家、商品"
          class="search-input"
          @keyup.enter="search"
          autofocus
        />
        <span v-if="keyword" class="clear-icon" @click="keyword = ''">✕</span>
      </div>

      <div v-if="showHistory" class="history-section">
        <div class="section-header">
          <span class="section-title">搜索历史</span>
          <span class="clear-btn" @click="clearHistory">清空</span>
        </div>
        <div class="keyword-list">
          <span
            v-for="word in historyKeywords"
            :key="word"
            class="keyword-item"
            @click="selectKeyword(word)"
          >
            {{ word }}
          </span>
        </div>
      </div>

      <div v-if="showHot" class="hot-section">
        <div class="section-header">
          <span class="section-title">热门搜索</span>
        </div>
        <div class="keyword-list">
          <span
            v-for="word in hotKeywords"
            :key="word"
            class="keyword-item hot"
            @click="selectKeyword(word)"
          >
            {{ word }}
          </span>
        </div>
      </div>

      <div v-if="showResults" class="results-section">
        <div v-if="loading" class="loading-wrapper">
          <Loading size="large" />
        </div>

        <div v-else-if="shops.length === 0" class="empty-wrapper">
          <Empty icon="🔍" text="没有找到相关商家" showButton buttonText="换个词试试" />
        </div>

        <div v-else class="shop-list">
          <div
            v-for="shop in shops"
            :key="shop.id"
            class="shop-item-wrapper"
          >
            <ShopCard :shop="shop" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.search-page {
  min-height: 100vh;
  background-color: #ffffff;
  padding-top: 44px;
  padding-top: calc(44px + env(safe-area-inset-top));
}

.search-content {
  padding: 16px;
}

.search-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  height: 40px;
  background-color: #f5f5f5;
  border-radius: 20px;
  padding: 0 16px;
  margin-bottom: 20px;
}

.search-icon {
  font-size: 16px;
  margin-right: 8px;
  color: #999999;
}

.search-input {
  flex: 1;
  height: 100%;
  background-color: transparent;
  font-size: 14px;
  color: #333333;
}

.search-input::placeholder {
  color: #999999;
}

.clear-icon {
  font-size: 14px;
  color: #999999;
  cursor: pointer;
  padding: 4px;
}

.search-btn {
  font-size: 14px;
  color: #ff6b35;
  font-weight: 500;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.section-title {
  font-size: 14px;
  font-weight: 500;
  color: #333333;
}

.clear-btn {
  font-size: 12px;
  color: #999999;
  cursor: pointer;
}

.keyword-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}

.keyword-item {
  padding: 8px 16px;
  background-color: #f5f5f5;
  color: #666666;
  font-size: 13px;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.2s;
}

.keyword-item:active {
  opacity: 0.7;
}

.keyword-item.hot {
  background-color: #fff0e6;
  color: #ff6b35;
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
  margin: 0 -16px;
}

.shop-item-wrapper {
  border-bottom: 1px solid #f0f0f0;
}

.shop-item-wrapper:last-child {
  border-bottom: none;
}
</style>
