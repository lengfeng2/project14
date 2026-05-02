<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { cityApi } from '@/api'
import type { City } from '@/types'
import NavBar from '@/components/common/NavBar.vue'
import Loading from '@/components/common/Loading.vue'

const router = useRouter()

const hotCities = ref<City[]>([])
const allCities = ref<City[]>([])
const searchKeyword = ref('')
const loading = ref(false)
const currentCity = ref<City>({ id: 1, name: '北京', pinyin: 'beijing', hot: true })

const filteredCities = computed(() => {
  if (!searchKeyword.value) return allCities.value
  const keyword = searchKeyword.value.toLowerCase()
  return allCities.value.filter(
    city => city.name.includes(searchKeyword.value) || 
            city.pinyin.toLowerCase().includes(keyword)
  )
})

const citiesByLetter = computed(() => {
  const map: Record<string, City[]> = {}
  filteredCities.value.forEach(city => {
    const letter = city.pinyin[0].toUpperCase()
    if (!map[letter]) {
      map[letter] = []
    }
    map[letter].push(city)
  })
  return Object.keys(map).sort().map(letter => ({
    letter,
    cities: map[letter]
  }))
})

const selectCity = (city: City) => {
  currentCity.value = city
  localStorage.setItem('currentCity', JSON.stringify(city))
  router.back()
}

const goBack = () => {
  router.back()
}

const locate = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    currentCity.value = { id: 1, name: '北京', pinyin: 'beijing', hot: true }
    selectCity(currentCity.value)
  }, 1500)
}

onMounted(async () => {
  const savedCity = localStorage.getItem('currentCity')
  if (savedCity) {
    currentCity.value = JSON.parse(savedCity)
  }

  const [hotRes, allRes] = await Promise.all([
    cityApi.getHotCities(),
    cityApi.getAllCities()
  ])

  if (hotRes.code === 200) {
    hotCities.value = hotRes.data
  }
  if (allRes.code === 200) {
    allCities.value = allRes.data
  }
})
</script>

<template>
  <div class="city-page">
    <NavBar title="选择城市" @back="goBack" />

    <div class="city-content">
      <div class="search-wrapper">
        <span class="search-icon">🔍</span>
        <input
          v-model="searchKeyword"
          type="text"
          placeholder="输入城市名称或拼音"
          class="search-input"
        />
      </div>

      <div class="current-city">
        <span class="label">当前城市</span>
        <div class="city-item active" @click="selectCity(currentCity)">
          <span>{{ currentCity.name }}</span>
        </div>
      </div>

      <div class="locate-section">
        <span class="label">定位</span>
        <div class="locate-btn" @click="locate">
          <Loading v-if="loading" size="small" />
          <template v-else>
            <span class="locate-icon">📍</span>
            <span>重新定位</span>
          </template>
        </div>
      </div>

      <div class="hot-section">
        <span class="label">热门城市</span>
        <div class="hot-cities">
          <div
            v-for="city in hotCities"
            :key="city.id"
            class="city-item"
            @click="selectCity(city)"
          >
            {{ city.name }}
          </div>
        </div>
      </div>

      <div class="all-section">
        <div
          v-for="group in citiesByLetter"
          :key="group.letter"
          class="city-group"
        >
          <div class="group-letter">{{ group.letter }}</div>
          <div class="group-cities">
            <div
              v-for="city in group.cities"
              :key="city.id"
              class="city-row"
              @click="selectCity(city)"
            >
              {{ city.name }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.city-page {
  min-height: 100vh;
  background-color: #ffffff;
  padding-top: 44px;
  padding-top: calc(44px + env(safe-area-inset-top));
}

.city-content {
  padding: 16px;
}

.search-wrapper {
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

.label {
  font-size: 13px;
  color: #999999;
  margin-bottom: 12px;
  display: block;
}

.current-city,
.locate-section,
.hot-section {
  margin-bottom: 20px;
}

.city-item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 70px;
  height: 36px;
  padding: 0 16px;
  background-color: #f5f5f5;
  border-radius: 4px;
  font-size: 14px;
  color: #333333;
  cursor: pointer;
  transition: all 0.2s;
}

.city-item:active {
  opacity: 0.7;
}

.city-item.active {
  background-color: #fff0e6;
  color: #ff6b35;
}

.locate-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background-color: #f5f5f5;
  border-radius: 4px;
  font-size: 14px;
  color: #666666;
  cursor: pointer;
  width: fit-content;
}

.locate-icon {
  font-size: 14px;
}

.hot-cities {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.all-section {
  margin: 0 -16px;
  padding: 0 16px;
}

.city-group {
  margin-bottom: 16px;
}

.group-letter {
  position: sticky;
  top: 0;
  z-index: 10;
  padding: 8px 0;
  font-size: 13px;
  font-weight: 500;
  color: #ff6b35;
  background-color: #ffffff;
}

.group-cities {
  border-top: 1px solid #f0f0f0;
}

.city-row {
  padding: 14px 0;
  font-size: 15px;
  color: #333333;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background-color 0.2s;
}

.city-row:active {
  background-color: #f5f5f5;
}

.city-row:last-child {
  border-bottom: none;
}
</style>
