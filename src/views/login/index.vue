<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { userApi } from '@/api'
import NavBar from '@/components/common/NavBar.vue'

const router = useRouter()
const userStore = useUserStore()

const phone = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

const login = async () => {
  error.value = ''
  
  if (!phone.value.trim()) {
    error.value = '请输入手机号'
    return
  }
  
  if (!/^1[3-9]\d{9}$/.test(phone.value)) {
    error.value = '请输入正确的手机号'
    return
  }
  
  if (!password.value.trim()) {
    error.value = '请输入密码'
    return
  }
  
  if (password.value.length < 6) {
    error.value = '密码至少6位'
    return
  }
  
  loading.value = true
  try {
    const success = await userStore.login(phone.value, password.value)
    if (success) {
      router.replace('/profile')
    } else {
      error.value = '登录失败，请检查手机号和密码'
    }
  } catch (err) {
    error.value = '登录失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

const goToRegister = () => {
  router.push('/register')
}

const goBack = () => {
  router.back()
}
</script>

<template>
  <div class="login-page">
    <NavBar title="登录" @back="goBack" />

    <div class="login-content">
      <div class="logo-section">
        <div class="logo">🍔</div>
        <h1 class="app-name">美食外卖</h1>
        <p class="app-slogan">美味即刻送达</p>
      </div>

      <div class="form-section">
        <div class="input-group">
          <label class="input-label">手机号</label>
          <input
            v-model="phone"
            type="tel"
            placeholder="请输入手机号"
            class="input-field"
            maxlength="11"
          />
        </div>

        <div class="input-group">
          <label class="input-label">密码</label>
          <input
            v-model="password"
            type="password"
            placeholder="请输入密码"
            class="input-field"
            @keyup.enter="login"
          />
        </div>

        <p v-if="error" class="error-text">{{ error }}</p>

        <button class="btn-login" :disabled="loading" @click="login">
          <span v-if="loading">登录中...</span>
          <span v-else>登录</span>
        </button>

        <div class="links">
          <span class="link" @click="goToRegister">新用户注册</span>
          <span class="link">忘记密码</span>
        </div>
      </div>

      <div class="other-login">
        <p class="other-title">其他登录方式</p>
        <div class="other-icons">
          <span class="other-icon">📱</span>
          <span class="other-icon">💬</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  background-color: #ffffff;
  padding-top: 44px;
  padding-top: calc(44px + env(safe-area-inset-top));
}

.login-content {
  padding: 40px 24px;
}

.logo-section {
  text-align: center;
  margin-bottom: 40px;
}

.logo {
  font-size: 64px;
  margin-bottom: 16px;
}

.app-name {
  font-size: 24px;
  font-weight: 500;
  color: #333333;
  margin: 0 0 8px 0;
}

.app-slogan {
  font-size: 14px;
  color: #999999;
  margin: 0;
}

.form-section {
  margin-bottom: 40px;
}

.input-group {
  margin-bottom: 20px;
}

.input-label {
  display: block;
  font-size: 14px;
  color: #666666;
  margin-bottom: 8px;
}

.input-field {
  width: 100%;
  height: 48px;
  padding: 0 16px;
  background-color: #f5f5f5;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  color: #333333;
  box-sizing: border-box;
}

.input-field::placeholder {
  color: #cccccc;
}

.error-text {
  font-size: 13px;
  color: #f44336;
  margin-bottom: 16px;
}

.btn-login {
  width: 100%;
  height: 48px;
  background-color: #ff6b35;
  color: #ffffff;
  font-size: 16px;
  font-weight: 500;
  border-radius: 24px;
  cursor: pointer;
  border: none;
}

.btn-login:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.links {
  display: flex;
  justify-content: space-between;
  margin-top: 16px;
}

.link {
  font-size: 13px;
  color: #666666;
  cursor: pointer;
}

.other-login {
  text-align: center;
}

.other-title {
  font-size: 13px;
  color: #999999;
  margin-bottom: 20px;
}

.other-icons {
  display: flex;
  justify-content: center;
  gap: 32px;
}

.other-icon {
  font-size: 32px;
  cursor: pointer;
}
</style>
