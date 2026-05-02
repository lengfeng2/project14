<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAddressStore } from '@/stores/address'
import type { Address } from '@/types'
import NavBar from '@/components/common/NavBar.vue'

const router = useRouter()
const route = useRoute()
const addressStore = useAddressStore()

const editId = computed(() => route.query.id ? Number(route.query.id) : null)
const isEdit = computed(() => editId.value !== null)

const form = ref({
  name: '',
  phone: '',
  province: '北京市',
  city: '北京市',
  district: '朝阳区',
  detail: '',
  isDefault: false
})

const loading = ref(false)
const error = ref('')

const provinces = ['北京市', '上海市', '广州市', '深圳市', '杭州市', '南京市', '成都市', '重庆市', '武汉市', '西安市', '天津市']
const cities = ['北京市', '上海市', '广州市', '深圳市', '杭州市', '南京市', '成都市', '重庆市', '武汉市', '西安市', '天津市']
const districts = ['朝阳区', '海淀区', '东城区', '西城区', '丰台区', '石景山区', '通州区', '大兴区', '顺义区', '昌平区']

const save = async () => {
  error.value = ''
  
  if (!form.value.name.trim()) {
    error.value = '请输入收货人姓名'
    return
  }
  
  if (!/^1[3-9]\d{9}$/.test(form.value.phone)) {
    error.value = '请输入正确的手机号'
    return
  }
  
  if (!form.value.detail.trim()) {
    error.value = '请输入详细地址'
    return
  }
  
  loading.value = true
  try {
    const addressData: Omit<Address, 'id'> = {
      name: form.value.name,
      phone: form.value.phone,
      province: form.value.province,
      city: form.value.city,
      district: form.value.district,
      detail: form.value.detail,
      isDefault: form.value.isDefault
    }
    
    if (isEdit.value) {
      await addressStore.updateAddress(editId.value!, addressData)
    } else {
      await addressStore.addAddress(addressData)
    }
    
    router.back()
  } catch (err) {
    error.value = '保存失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  if (isEdit.value && addressStore.selectedAddress) {
    const addr = addressStore.selectedAddress
    form.value = {
      name: addr.name,
      phone: addr.phone,
      province: addr.province,
      city: addr.city,
      district: addr.district,
      detail: addr.detail,
      isDefault: addr.isDefault
    }
  }
})
</script>

<template>
  <div class="address-edit-page">
    <NavBar :title="isEdit ? '编辑地址' : '新增地址'" @back="goBack">
      <template #right>
        <button class="save-btn" :disabled="loading" @click="save">
          <span v-if="loading">保存中...</span>
          <span v-else>保存</span>
        </button>
      </template>
    </NavBar>

    <div class="form-section">
      <div class="input-group">
        <label class="input-label">收货人</label>
        <input
          v-model="form.name"
          type="text"
          placeholder="请输入收货人姓名"
          class="input-field"
          maxlength="20"
        />
      </div>

      <div class="input-group">
        <label class="input-label">手机号码</label>
        <input
          v-model="form.phone"
          type="tel"
          placeholder="请输入手机号码"
          class="input-field"
          maxlength="11"
        />
      </div>

      <div class="input-group">
        <label class="input-label">所在地区</label>
        <div class="region-select">
          <select v-model="form.province" class="select-field">
            <option v-for="p in provinces" :key="p" :value="p">{{ p }}</option>
          </select>
          <select v-model="form.city" class="select-field">
            <option v-for="c in cities" :key="c" :value="c">{{ c }}</option>
          </select>
          <select v-model="form.district" class="select-field">
            <option v-for="d in districts" :key="d" :value="d">{{ d }}</option>
          </select>
        </div>
      </div>

      <div class="input-group">
        <label class="input-label">详细地址</label>
        <input
          v-model="form.detail"
          type="text"
          placeholder="街道、楼牌号等"
          class="input-field"
          maxlength="100"
        />
      </div>

      <div class="default-option">
        <label class="default-checkbox">
          <input type="checkbox" v-model="form.isDefault" />
          <span class="checkbox-box" :class="{ checked: form.isDefault }">
            <span v-if="form.isDefault" class="checkmark">✓</span>
          </span>
          <span class="checkbox-label">设为默认地址</span>
        </label>
      </div>

      <p v-if="error" class="error-text">{{ error }}</p>
    </div>
  </div>
</template>

<style scoped>
.address-edit-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-top: 44px;
  padding-top: calc(44px + env(safe-area-inset-top));
}

.save-btn {
  font-size: 15px;
  color: #ff6b35;
  font-weight: 500;
}

.save-btn:disabled {
  opacity: 0.6;
}

.form-section {
  background-color: #ffffff;
  margin-top: 8px;
  padding: 0 16px;
}

.input-group {
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.input-group:last-of-type {
  border-bottom: none;
}

.input-label {
  display: block;
  font-size: 14px;
  color: #333333;
  margin-bottom: 8px;
}

.input-field {
  width: 100%;
  height: 44px;
  padding: 0 12px;
  background-color: #f5f5f5;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  color: #333333;
  box-sizing: border-box;
}

.input-field::placeholder {
  color: #cccccc;
}

.region-select {
  display: flex;
  gap: 8px;
}

.select-field {
  flex: 1;
  height: 44px;
  padding: 0 12px;
  background-color: #f5f5f5;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  color: #333333;
  box-sizing: border-box;
}

.default-option {
  padding: 16px 0;
}

.default-checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.default-checkbox input[type="checkbox"] {
  display: none;
}

.checkbox-box {
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 1px solid #dddddd;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #ffffff;
}

.checkbox-box.checked {
  background-color: #ff6b35;
  border-color: #ff6b35;
}

.checkmark {
  color: #ffffff;
  font-size: 12px;
  font-weight: bold;
}

.checkbox-label {
  font-size: 14px;
  color: #333333;
}

.error-text {
  font-size: 13px;
  color: #f44336;
  padding: 12px 0;
}
</style>
