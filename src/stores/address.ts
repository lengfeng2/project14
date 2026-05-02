import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Address } from '@/types'
import { addressApi } from '@/api'

export const useAddressStore = defineStore('address', () => {
  const addresses = ref<Address[]>([])
  const selectedAddress = ref<Address | null>(null)

  const defaultAddress = computed(() => {
    return addresses.value.find(addr => addr.isDefault) || null
  })

  async function fetchAddresses() {
    const res = await addressApi.getAddresses()
    if (res.code === 200) {
      addresses.value = res.data
    }
    return addresses.value
  }

  async function addAddress(address: Omit<Address, 'id'>) {
    const res = await addressApi.addAddress(address)
    if (res.code === 200) {
      addresses.value.push(res.data)
      return res.data
    }
    return null
  }

  async function updateAddress(id: number, address: Partial<Address>) {
    const res = await addressApi.updateAddress(id, address)
    if (res.code === 200) {
      const index = addresses.value.findIndex(addr => addr.id === id)
      if (index > -1) {
        addresses.value[index] = res.data
      }
      return res.data
    }
    return null
  }

  async function deleteAddress(id: number) {
    const res = await addressApi.deleteAddress(id)
    if (res.code === 200 && res.data) {
      const index = addresses.value.findIndex(addr => addr.id === id)
      if (index > -1) {
        addresses.value.splice(index, 1)
      }
      return true
    }
    return false
  }

  async function setDefaultAddress(id: number) {
    for (const addr of addresses.value) {
      if (addr.isDefault) {
        await updateAddress(addr.id, { isDefault: false })
      }
    }
    return await updateAddress(id, { isDefault: true })
  }

  function selectAddress(address: Address) {
    selectedAddress.value = address
  }

  function clearSelectedAddress() {
    selectedAddress.value = null
  }

  return {
    addresses,
    selectedAddress,
    defaultAddress,
    fetchAddresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    selectAddress,
    clearSelectedAddress
  }
})
