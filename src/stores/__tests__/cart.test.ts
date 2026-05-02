import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useCartStore } from '@/stores/cart'
import type { CartItem } from '@/types'

describe('useCartStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('should initialize with empty cart', () => {
    const store = useCartStore()
    expect(store.items).toEqual([])
    expect(store.totalCount).toBe(0)
    expect(store.totalPrice).toBe(0)
  })

  it('should calculate total count correctly', () => {
    const store = useCartStore()
    
    store.items = [
      { id: 1, productId: 1, productName: '测试商品1', productImage: '', price: 10, quantity: 2, shopId: 1, shopName: '测试商家' },
      { id: 2, productId: 2, productName: '测试商品2', productImage: '', price: 20, quantity: 3, shopId: 1, shopName: '测试商家' }
    ]
    
    expect(store.totalCount).toBe(5)
  })

  it('should calculate total price correctly', () => {
    const store = useCartStore()
    
    store.items = [
      { id: 1, productId: 1, productName: '测试商品1', productImage: '', price: 10, quantity: 2, shopId: 1, shopName: '测试商家' },
      { id: 2, productId: 2, productName: '测试商品2', productImage: '', price: 20, quantity: 3, shopId: 1, shopName: '测试商家' }
    ]
    
    expect(store.totalPrice).toBe(80)
  })

  it('should get items by shop id correctly', () => {
    const store = useCartStore()
    
    store.items = [
      { id: 1, productId: 1, productName: '测试商品1', productImage: '', price: 10, quantity: 2, shopId: 1, shopName: '商家1' },
      { id: 2, productId: 2, productName: '测试商品2', productImage: '', price: 20, quantity: 3, shopId: 2, shopName: '商家2' },
      { id: 3, productId: 3, productName: '测试商品3', productImage: '', price: 15, quantity: 1, shopId: 1, shopName: '商家1' }
    ]
    
    const shop1Items = store.getItemsByShopId(1)
    const shop2Items = store.getItemsByShopId(2)
    
    expect(shop1Items.length).toBe(2)
    expect(shop2Items.length).toBe(1)
    expect(shop1Items.every(item => item.shopId === 1)).toBe(true)
  })

  it('should clear shop cart correctly', () => {
    const store = useCartStore()
    
    store.items = [
      { id: 1, productId: 1, productName: '测试商品1', productImage: '', price: 10, quantity: 2, shopId: 1, shopName: '商家1' },
      { id: 2, productId: 2, productName: '测试商品2', productImage: '', price: 20, quantity: 3, shopId: 2, shopName: '商家2' }
    ]
    
    store.clearShopCart(1)
    
    expect(store.items.length).toBe(1)
    expect(store.items[0].shopId).toBe(2)
  })
})
