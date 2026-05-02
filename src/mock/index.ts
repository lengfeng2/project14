import {
  mockUser,
  mockCities,
  mockCategories,
  mockShops,
  mockProductCategories,
  mockAddresses,
  mockOrders,
  mockCoupons,
  mockReviews
} from './data'
import type { User, City, Category, Shop, ProductCategory, Address, Order, Coupon, Review, CartItem } from '@/types'

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export const mockApi = {
  user: {
    login: async (phone: string, password: string): Promise<{ token: string; user: User }> => {
      await delay(500)
      if (phone && password) {
        return {
          token: 'mock-token-' + Date.now(),
          user: mockUser
        }
      }
      throw new Error('手机号或密码错误')
    },

    register: async (phone: string, password: string, code: string): Promise<{ token: string; user: User }> => {
      await delay(500)
      if (phone && password && code) {
        return {
          token: 'mock-token-' + Date.now(),
          user: { ...mockUser, phone }
        }
      }
      throw new Error('注册失败')
    },

    getUserInfo: async (): Promise<User> => {
      await delay(300)
      return mockUser
    },

    sendCode: async (_phone: string): Promise<boolean> => {
      await delay(300)
      return true
    }
  },

  city: {
    getHotCities: async (): Promise<City[]> => {
      await delay(300)
      return mockCities.filter(city => city.hot)
    },

    getAllCities: async (): Promise<City[]> => {
      await delay(300)
      return mockCities
    },

    searchCities: async (keyword: string): Promise<City[]> => {
      await delay(300)
      return mockCities.filter(
        city => city.name.includes(keyword) || city.pinyin.includes(keyword.toLowerCase())
      )
    }
  },

  category: {
    getCategories: async (): Promise<Category[]> => {
      await delay(300)
      return mockCategories
    }
  },

  shop: {
    getShops: async (params?: {
      categoryId?: number
      keyword?: string
      page?: number
      pageSize?: number
    }): Promise<{ list: Shop[]; total: number }> => {
      await delay(500)
      let shops = [...mockShops]
      
      if (params?.keyword) {
        shops = shops.filter(
          shop => shop.name.includes(params.keyword!) || 
                  shop.tags.some(tag => tag.includes(params.keyword!))
        )
      }
      
      const page = params?.page || 1
      const pageSize = params?.pageSize || 10
      const start = (page - 1) * pageSize
      const end = start + pageSize
      
      return {
        list: shops.slice(start, end),
        total: shops.length
      }
    },

    getShopById: async (id: number): Promise<Shop | undefined> => {
      await delay(300)
      return mockShops.find(shop => shop.id === id)
    }
  },

  product: {
    getProductCategories: async (_shopId: number): Promise<ProductCategory[]> => {
      await delay(500)
      return mockProductCategories
    },

    getReviews: async (_shopId: number, _page?: number, _pageSize?: number): Promise<{ list: Review[]; total: number }> => {
      await delay(300)
      return {
        list: mockReviews,
        total: mockReviews.length
      }
    }
  },

  cart: {
    getCartItems: async (): Promise<CartItem[]> => {
      await delay(300)
      const cart = localStorage.getItem('cart')
      return cart ? JSON.parse(cart) : []
    },

    addCartItem: async (item: Omit<CartItem, 'id'>): Promise<CartItem> => {
      await delay(300)
      const cart = await mockApi.cart.getCartItems()
      const newItem: CartItem = {
        ...item,
        id: Date.now()
      }
      cart.push(newItem)
      localStorage.setItem('cart', JSON.stringify(cart))
      return newItem
    },

    updateCartItem: async (id: number, quantity: number): Promise<CartItem> => {
      await delay(300)
      const cart = await mockApi.cart.getCartItems()
      const index = cart.findIndex(item => item.id === id)
      if (index > -1) {
        cart[index].quantity = quantity
        localStorage.setItem('cart', JSON.stringify(cart))
        return cart[index]
      }
      throw new Error('购物车项不存在')
    },

    removeCartItem: async (id: number): Promise<boolean> => {
      await delay(300)
      const cart = await mockApi.cart.getCartItems()
      const index = cart.findIndex(item => item.id === id)
      if (index > -1) {
        cart.splice(index, 1)
        localStorage.setItem('cart', JSON.stringify(cart))
        return true
      }
      return false
    },

    clearCart: async (): Promise<boolean> => {
      await delay(300)
      localStorage.removeItem('cart')
      return true
    }
  },

  address: {
    getAddresses: async (): Promise<Address[]> => {
      await delay(300)
      return mockAddresses
    },

    getDefaultAddress: async (): Promise<Address | undefined> => {
      await delay(300)
      return mockAddresses.find(addr => addr.isDefault)
    },

    addAddress: async (address: Omit<Address, 'id'>): Promise<Address> => {
      await delay(300)
      const newAddress: Address = {
        ...address,
        id: Date.now()
      }
      mockAddresses.push(newAddress)
      return newAddress
    },

    updateAddress: async (id: number, address: Partial<Address>): Promise<Address> => {
      await delay(300)
      const index = mockAddresses.findIndex(addr => addr.id === id)
      if (index > -1) {
        mockAddresses[index] = { ...mockAddresses[index], ...address }
        return mockAddresses[index]
      }
      throw new Error('地址不存在')
    },

    deleteAddress: async (id: number): Promise<boolean> => {
      await delay(300)
      const index = mockAddresses.findIndex(addr => addr.id === id)
      if (index > -1) {
        mockAddresses.splice(index, 1)
        return true
      }
      return false
    }
  },

  order: {
    getOrders: async (status?: string): Promise<Order[]> => {
      await delay(300)
      if (status && status !== 'all') {
        return mockOrders.filter(order => order.status === status)
      }
      return mockOrders
    },

    getOrderById: async (id: number): Promise<Order | undefined> => {
      await delay(300)
      return mockOrders.find(order => order.id === id)
    },

    createOrder: async (orderData: {
      shopId: number
      items: CartItem[]
      addressId: number
      remark?: string
      couponId?: number
    }): Promise<Order> => {
      await delay(500)
      const shop = mockShops.find(s => s.id === orderData.shopId)
      const address = mockAddresses.find(a => a.id === orderData.addressId)
      
      if (!shop || !address) {
        throw new Error('商家或地址不存在')
      }
      
      const totalAmount = orderData.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
      let discountAmount = 0
      
      if (orderData.couponId) {
        const coupon = mockCoupons.find(c => c.id === orderData.couponId)
        if (coupon && totalAmount >= coupon.minAmount) {
          discountAmount = coupon.discount
        }
      }
      
      const newOrder: Order = {
        id: mockOrders.length + 1,
        orderNo: 'FD' + Date.now().toString(),
        shopId: orderData.shopId,
        shopName: shop.name,
        shopLogo: shop.logo,
        status: 'pending',
        statusText: '待支付',
        createTime: new Date().toISOString().replace('T', ' ').substring(0, 19),
        totalAmount,
        discountAmount,
        deliveryFee: shop.deliveryFee,
        payAmount: totalAmount - discountAmount + shop.deliveryFee,
        items: orderData.items.map(item => ({
          id: item.id,
          productId: item.productId,
          productName: item.productName,
          productImage: item.productImage,
          price: item.price,
          quantity: item.quantity,
          specs: item.specs
        })),
        address,
        remark: orderData.remark || ''
      }
      
      mockOrders.unshift(newOrder)
      return newOrder
    },

    payOrder: async (orderId: number): Promise<boolean> => {
      await delay(500)
      const order = mockOrders.find(o => o.id === orderId)
      if (order) {
        order.status = 'paid'
        order.statusText = '待接单'
        return true
      }
      return false
    },

    cancelOrder: async (orderId: number): Promise<boolean> => {
      await delay(300)
      const order = mockOrders.find(o => o.id === orderId)
      if (order) {
        order.status = 'cancelled'
        order.statusText = '已取消'
        return true
      }
      return false
    },

    confirmOrder: async (orderId: number): Promise<boolean> => {
      await delay(300)
      const order = mockOrders.find(o => o.id === orderId)
      if (order) {
        order.status = 'completed'
        order.statusText = '已完成'
        return true
      }
      return false
    }
  },

  coupon: {
    getCoupons: async (status?: string): Promise<Coupon[]> => {
      await delay(300)
      if (status && status !== 'all') {
        return mockCoupons.filter(coupon => coupon.status === status)
      }
      return mockCoupons
    },

    getAvailableCoupons: async (amount: number, shopId?: number): Promise<Coupon[]> => {
      await delay(300)
      return mockCoupons.filter(coupon => {
        const isUnused = coupon.status === 'unused'
        const meetsMinAmount = amount >= coupon.minAmount
        const isShopMatch = !coupon.shopId || coupon.shopId === shopId
        return isUnused && meetsMinAmount && isShopMatch
      })
    }
  }
}
