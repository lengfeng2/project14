<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAddressStore } from '@/stores/address'
import type { Address } from '@/types'
import NavBar from '@/components/common/NavBar.vue'
import Loading from '@/components/common/Loading.vue'
import Empty from '@/components/common/Empty.vue'

const router = useRouter()
const route = useRoute()
const addressStore = useAddressStore()

const addresses = ref<Address[]>([])
const loading = ref(false)
const selectMode = computed(() => route.query.select === 'true')

const goToEdit = (address?: Address) => {
  if (address) {
    addressStore.selectAddress(address)
    router.push(`/address/edit?id=${address.id}`)
  } else {
    router.push('/address/edit')
  }
}

const deleteAddress = async (id: number) => {
  const confirmed = confirm('确定要删除这个地址吗？')
  if (confirmed) {
    await addressStore.deleteAddress(id)
    addresses.value = addresses.value.filter(a => a.id !== id)
  }
}

const setDefault = async (address: Address) => {
  if (!address.isDefault) {
    await addressStore.setDefaultAddress(address.id)
    addresses.value.forEach(a => {
      a.isDefault = a.id === address.id
    })
  }
}

const selectAddress = (address: Address) => {
  if (selectMode.value) {
    addressStore.selectAddress(address)
    router.back()
  }
}

const goBack = () => {
  router.back()
}

const goToShopList = () => {
  router.push('/home')
}

onMounted(async () => {
  loading.value = true
  try {
    const data = await addressStore.fetchAddresses()
    addresses.value = data
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="address-page">
    <NavBar :title="selectMode ? '选择地址' : '地址管理'" @back="goBack" />

    <div v-if="loading" class="loading-wrapper">
      <Loading size="large" />
    </div>

    <div v-else-if="addresses.length === 0" class="empty-wrapper">
      <Empty
        icon="📍"
        text="暂无收货地址"
        show-button
        button-text="新增地址"
        @click="goToEdit()"
      />
    </div>

    <template v-else>
      <div class="address-list">
        <div
          v-for="address in addresses"
          :key="address.id"
          class="address-card"
          @click="selectAddress(address)"
        >
          <div class="address-info">
            <div class="address-header">
              <span class="address-name">{{ address.name }}</span>
              <span class="address-phone">{{ address.phone }}</span>
              <span v-if="address.isDefault" class="default-tag">默认</span>
            </div>
            <p class="address-detail">
              {{ address.province }}{{ address.city }}{{ address.district }}{{ address.detail }}
            </p>
          </div>
          <div class="address-actions" @click.stop>
            <label class="default-checkbox" @click="setDefault(address)">
              <input type="radio" :checked="address.isDefault" name="default" />
              <span class="checkbox-label">设为默认</span>
            </label>
            <div class="action-buttons">
              <button class="btn-edit" @click="goToEdit(address)">编辑</button>
              <button class="btn-delete" @click="deleteAddress(address.id)">删除</button>
            </div>
          </div>
        </div>
      </div>
    </template>

    <div class="add-footer">
      <button class="btn-add" @click="goToEdit()">
        + 新增收货地址
      </button>
    </div>
  </div>
</template>

<style scoped>
.address-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-top: 44px;
  padding-top: calc(44px + env(safe-area-inset-top));
  padding-bottom: 80px;
}

.loading-wrapper,
.empty-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px 0;
}

.address-list {
  margin-top: 8px;
}

.address-card {
  background-color: #ffffff;
  margin-bottom: 8px;
  padding: 16px;
  cursor: pointer;
}

.address-info {
  margin-bottom: 12px;
}

.address-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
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

.address-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.default-checkbox {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}

.default-checkbox input[type="radio"] {
  width: 16px;
  height: 16px;
  accent-color: #ff6b35;
}

.checkbox-label {
  font-size: 13px;
  color: #666666;
}

.action-buttons {
  display: flex;
  gap: 16px;
}

.btn-edit,
.btn-delete {
  font-size: 13px;
  color: #666666;
  cursor: pointer;
  padding: 0;
}

.add-footer {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 750px;
  padding: 12px 16px;
  background-color: #ffffff;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
  z-index: 100;
  padding-bottom: calc(12px + env(safe-area-inset-bottom));
}

.btn-add {
  width: 100%;
  height: 44px;
  background-color: #ff6b35;
  color: #ffffff;
  font-size: 15px;
  font-weight: 500;
  border-radius: 22px;
  cursor: pointer;
  border: none;
}
</style>
