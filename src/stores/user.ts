import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '@/types'
import { userApi } from '@/api'

export const useUserStore = defineStore('user', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(localStorage.getItem('token'))
  const isLoggedIn = computed(() => !!token.value)

  async function login(phone: string, password: string) {
    const res = await userApi.login(phone, password)
    if (res.code === 200) {
      token.value = res.data.token
      user.value = res.data.user
      localStorage.setItem('token', res.data.token)
      return true
    }
    return false
  }

  async function register(phone: string, password: string, code: string) {
    const res = await userApi.register(phone, password, code)
    if (res.code === 200) {
      token.value = res.data.token
      user.value = res.data.user
      localStorage.setItem('token', res.data.token)
      return true
    }
    return false
  }

  async function getUserInfo() {
    if (!token.value) return null
    const res = await userApi.getUserInfo()
    if (res.code === 200) {
      user.value = res.data
      return res.data
    }
    return null
  }

  function logout() {
    user.value = null
    token.value = null
    localStorage.removeItem('token')
  }

  return {
    user,
    token,
    isLoggedIn,
    login,
    register,
    getUserInfo,
    logout
  }
})
