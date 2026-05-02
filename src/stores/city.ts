import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import type { City } from '@/types'

export const useCityStore = defineStore('city', () => {
  const currentCity = ref<City>({
    id: 1,
    name: '北京',
    pinyin: 'beijing',
    hot: true
  })

  const savedCity = localStorage.getItem('currentCity')
  if (savedCity) {
    try {
      currentCity.value = JSON.parse(savedCity)
    } catch (e) {
      console.error('Failed to parse saved city:', e)
    }
  }

  watch(
    currentCity,
    (newCity) => {
      localStorage.setItem('currentCity', JSON.stringify(newCity))
    },
    { deep: true }
  )

  function setCity(city: City) {
    currentCity.value = city
  }

  return {
    currentCity,
    setCity
  }
})
