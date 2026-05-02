import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAddressStore } from '@/stores/address'
import { addressApi } from '@/api'
import type { Address } from '@/types'

vi.mock('@/api', () => ({
  addressApi: {
    getAddresses: vi.fn(),
    addAddress: vi.fn(),
    updateAddress: vi.fn(),
    deleteAddress: vi.fn()
  }
}))

const mockAddresses: Address[] = [
  {
    id: 1,
    name: '张三',
    phone: '13800138001',
    province: '北京市',
    city: '北京市',
    district: '朝阳区',
    detail: '建国路88号',
    isDefault: true
  },
  {
    id: 2,
    name: '李四',
    phone: '13900139002',
    province: '北京市',
    city: '北京市',
    district: '海淀区',
    detail: '中关村大街1号',
    isDefault: false
  }
]

describe('useAddressStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('should initialize with correct defaults', () => {
    const store = useAddressStore()
    expect(store.addresses).toEqual([])
    expect(store.selectedAddress).toBeNull()
    expect(store.defaultAddress).toBeNull()
  })

  it('should fetch addresses correctly', async () => {
    vi.mocked(addressApi.getAddresses).mockResolvedValue({
      code: 200,
      message: 'success',
      data: mockAddresses
    })

    const store = useAddressStore()
    const result = await store.fetchAddresses()

    expect(result).toEqual(mockAddresses)
    expect(store.addresses).toEqual(mockAddresses)
  })

  it('should get default address correctly', async () => {
    vi.mocked(addressApi.getAddresses).mockResolvedValue({
      code: 200,
      message: 'success',
      data: mockAddresses
    })

    const store = useAddressStore()
    await store.fetchAddresses()

    expect(store.defaultAddress).toEqual(mockAddresses[0])
  })

  it('should select address correctly', () => {
    const store = useAddressStore()
    const testAddress: Address = {
      id: 3,
      name: '王五',
      phone: '13700137003',
      province: '上海市',
      city: '上海市',
      district: '浦东新区',
      detail: '陆家嘴金融中心',
      isDefault: false
    }

    store.selectAddress(testAddress)
    expect(store.selectedAddress).toEqual(testAddress)
  })

  it('should clear selected address correctly', () => {
    const store = useAddressStore()
    const testAddress: Address = {
      id: 3,
      name: '王五',
      phone: '13700137003',
      province: '上海市',
      city: '上海市',
      district: '浦东新区',
      detail: '陆家嘴金融中心',
      isDefault: false
    }

    store.selectAddress(testAddress)
    store.clearSelectedAddress()
    
    expect(store.selectedAddress).toBeNull()
  })

  it('should add address correctly', async () => {
    const newAddress: Omit<Address, 'id'> = {
      name: '赵六',
      phone: '13600136004',
      province: '广州市',
      city: '广州市',
      district: '天河区',
      detail: '珠江新城',
      isDefault: false
    }

    const addedAddress: Address = {
      ...newAddress,
      id: 3
    }

    vi.mocked(addressApi.addAddress).mockResolvedValue({
      code: 200,
      message: 'success',
      data: addedAddress
    })

    const store = useAddressStore()
    const result = await store.addAddress(newAddress)

    expect(result).toEqual(addedAddress)
    expect(store.addresses).toContain(addedAddress)
  })

  it('should delete address correctly', async () => {
    vi.mocked(addressApi.deleteAddress).mockResolvedValue({
      code: 200,
      message: 'success',
      data: true
    })

    const store = useAddressStore()
    store.addresses = [...mockAddresses]

    const result = await store.deleteAddress(1)

    expect(result).toBe(true)
    expect(store.addresses).toHaveLength(1)
    expect(store.addresses[0].id).toBe(2)
  })
})
