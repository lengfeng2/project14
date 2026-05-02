<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { userApi } from '@/api'
import NavBar from '@/components/common/NavBar.vue'

const router = useRouter()
const userStore = useUserStore()

const phone = ref('')
const code = ref('')
const password = ref('')
const confirmPassword = ref('')
const loading = ref(false)
const sendingCode = ref(false)
const error = ref('')
const countdown = ref(0)

const canSendCode = computed(() => countdown.value === 0 && phone.value.length === 11)
const countdownText = computed(() => {
  if (countdown.value > 0) {
    return `${countdown.value}s后重新获取`
  }
  return '获取验证码'
})

const sendCode = async () => {
  if (!/^1[3-9]\d{9}$/.test(phone.value)) {
    error.value = '请输入正确的手机号'
    return
  }
  
  sendingCode.value = true
  try {
    const res = await userApi.sendCode(phone.value)
    if (res.code === 200 && res.data) {
      countdown.value = 60
      const timer = setInterval(() => {
        countdown.value--
        if (countdown.value <= 0) {
          clearInterval(timer)
        }
      }, 1000)
    }
  } catch (err) {
    error.value = '发送失败，请稍后重试'
  } finally {
    sendingCode.value = false
  }
}

const register = async () => {
  error.value = ''
  
  if (!/^1[3-9]\d{9}$/.test(phone.value)) {
    error.value = '请输入正确的手机号'
    return
  }
  
  if (!code.value.trim()) {
    error.value = '请输入验证码'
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
  
  if (password.value !== confirmPassword.value) {
    error.value = '两次密码输入不一致'
    return
  }
  
  loading.value = true
  try {
    const success = await userStore.register(phone.value, password.value, code.value)
    if (success) {
      router.replace('/profile')
    } else {
      error.value = '注册失败，请检查验证码'
    }
  } catch (err) {
    error.value = '注册失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

const goToLogin = () => {
  router.push('/login')
}

const goBack = () => {
  router.back()
}
</script>

<template>
  <div class="register-page">
    <NavBar title="注册" @back="goBack" />

    <div class="register-content">
      <div class="header-section">
        <h1 class="page-title">新用户注册</h1>
        <p class="page-desc">注册后享受更多优惠</p>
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

        <div class="input-group code-group">
          <label class="input-label">验证码</label>
          <div class="code-row">
            <input
              v-model="code"
              type="text"
              placeholder="请输入验证码"
              class="input-field code-input"
              maxlength="6"
            />
            <button
              class="btn-code"
              :disabled="!canSendCode || sendingCode"
              @click="sendCode"
            >
              <span v-if="sendingCode">发送中...</span>
              <span v-else>{{ countdownText }}</span>
            </button>
          </div>
        </div>

        <div class="input-group">
          <label class="input-label">密码</label>
          <input
            v-model="password"
            type="password"
            placeholder="请设置6-16位密码"
            class="input-field"
          />
        </div>

        <div class="input-group">
          <label class="input-label">确认密码</label>
          <input
            v-model="confirmPassword"
            type="password"
            placeholder="请再次输入密码"
            class="input-field"
            @keyup.enter="register"
          />
        </div>

        <p v-if="error" class="error-text">{{ error }}</p>

        <button class="btn-register" :disabled="loading" @click="register">
          <span v-if="loading">注册中...</span>
          <span v-else>注册</span>
        </button>

        <div class="login-link">
          已有账号？
          <span class="link" @click="goToLogin">立即登录</span>
        </div>
      </div>

      <div class="agreement">
        <p class="agreement-text">
          注册即表示同意
          <span class="agreement-link">《用户协议》</span>
          和
          <span class="agreement-link">《隐私政策》</span>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.register-page {
  min-height: 100vh;
  background-color: #ffffff;
  padding-top: 44px;
  padding-top: calc(44px + env(safe-area-inset-top));
}

.register-content {
  padding: 32px 24px;
}

.header-section {
  text-align: center;
  margin-bottom: 32px;
}

.page-title {
  font-size: 24px;
  font-weight: 500;
  color: #333333;
  margin: 0 0 8px 0;
}

.page-desc {
  font-size: 14px;
  color: #999999;
  margin: 0;
}

.form-section {
  margin-bottom: 32px;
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

.code-group .code-row {
  display: flex;
  gap: 12px;
}

.code-input {
  flex: 1;
}

.btn-code {
  flex-shrink: 0;
  height: 48px;
  padding: 0 16px;
  background-color: #fff0e6;
  color: #ff6b35;
  font-size: 13px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  white-space: nowrap;
}

.btn-code:disabled {
  color: #999999;
  background-color: #f5f5f5;
  cursor: not-allowed;
}

.error-text {
  font-size: 13px;
  color: #f44336;
  margin-bottom: 16px;
}

.btn-register {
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

.btn-register:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.login-link {
  text-align: center;
  margin-top: 16px;
  font-size: 13px;
  color: #999999;
}

.login-link .link {
  color: #ff6b35;
  cursor: pointer;
}

.agreement {
  text-align: center;
}

.agreement-text {
  font-size: 12px;
  color: #999999;
  line-height: 1.6;
}

.agreement-link {
  color: #ff6b35;
  cursor: pointer;
}
</style>
