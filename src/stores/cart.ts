import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { CartItem } from '@/types'
import { cartApi } from '@/api'

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])

  const initCartItems = () => {
    const savedCart = localStorage.getItem('cart')
    if (savedCart) {
      try {
        items.value = JSON.parse(savedCart)
      } catch (e) {
        console.error('Failed to parse cart from localStorage:', e)
        items.value = []
      }
    }
  }

  initCartItems()

  const totalCount = computed(() => {
    return items.value.reduce((sum, item) => sum + item.quantity, 0)
  })

  const totalPrice = computed(() => {
    return items.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
  })

  const shopItems = computed(() => {
    const map = new Map<number, CartItem[]>()
    items.value.forEach(item => {
      const shopItems = map.get(item.shopId) || []
      shopItems.push(item)
      map.set(item.shopId, shopItems)
    })
    return map
  })

  async function fetchCartItems() {
    const res = await cartApi.getCartItems()
    if (res.code === 200) {
      items.value = res.data
    }
    return items.value
  }

  async function addItem(item: Omit<CartItem, 'id'>) {
    const existingIndex = items.value.findIndex(
      i => i.productId === item.productId && i.specs === item.specs && i.shopId === item.shopId
    )

    if (existingIndex > -1) {
      const existingItem = items.value[existingIndex]
      await updateQuantity(existingItem.id, existingItem.quantity + item.quantity)
      return existingItem
    }

    const res = await cartApi.addCartItem(item)
    if (res.code === 200) {
      items.value.push(res.data)
      return res.data
    }
    return null
  }

  async function updateQuantity(id: number, quantity: number) {
    if (quantity <= 0) {
      await removeItem(id)
      return
    }

    const res = await cartApi.updateCartItem(id, quantity)
    if (res.code === 200) {
      const index = items.value.findIndex(item => item.id === id)
      if (index > -1) {
        items.value[index].quantity = quantity
      }
    }
  }

  async function removeItem(id: number) {
    const res = await cartApi.removeCartItem(id)
    if (res.code === 200 && res.data) {
      const index = items.value.findIndex(item => item.id === id)
      if (index > -1) {
        items.value.splice(index, 1)
      }
    }
  }

  async function clearCart() {
    const res = await cartApi.clearCart()
    if (res.code === 200 && res.data) {
      items.value = []
    }
  }

  function getItemsByShopId(shopId: number) {
    return items.value.filter(item => item.shopId === shopId)
  }

  function clearShopCart(shopId: number) {
    items.value = items.value.filter(item => item.shopId !== shopId)
    localStorage.setItem('cart', JSON.stringify(items.value))
  }

  return {
    items,
    totalCount,
    totalPrice,
    shopItems,
    fetchCartItems,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    getItemsByShopId,
    clearShopCart
  }
})
