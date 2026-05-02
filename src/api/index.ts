import { mockApi } from '@/mock'
import type { ApiResponse } from '@/utils/request'
import type { User, City, Category, Shop, ProductCategory, Address, Order, Coupon, Review, CartItem } from '@/types'

export const userApi = {
  login: (phone: string, password: string): Promise<ApiResponse<{ token: string; user: User }>> => {
    return mockApi.user.login(phone, password).then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  },

  register: (phone: string, password: string, code: string): Promise<ApiResponse<{ token: string; user: User }>> => {
    return mockApi.user.register(phone, password, code).then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  },

  getUserInfo: (): Promise<ApiResponse<User>> => {
    return mockApi.user.getUserInfo().then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  },

  sendCode: (phone: string): Promise<ApiResponse<boolean>> => {
    return mockApi.user.sendCode(phone).then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  }
}

export const cityApi = {
  getHotCities: (): Promise<ApiResponse<City[]>> => {
    return mockApi.city.getHotCities().then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  },

  getAllCities: (): Promise<ApiResponse<City[]>> => {
    return mockApi.city.getAllCities().then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  },

  searchCities: (keyword: string): Promise<ApiResponse<City[]>> => {
    return mockApi.city.searchCities(keyword).then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  }
}

export const categoryApi = {
  getCategories: (): Promise<ApiResponse<Category[]>> => {
    return mockApi.category.getCategories().then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  }
}

export const shopApi = {
  getShops: (params?: {
    categoryId?: number
    keyword?: string
    page?: number
    pageSize?: number
  }): Promise<ApiResponse<{ list: Shop[]; total: number }>> => {
    return mockApi.shop.getShops(params).then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  },

  getShopById: (id: number): Promise<ApiResponse<Shop | undefined>> => {
    return mockApi.shop.getShopById(id).then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  }
}

export const productApi = {
  getProductCategories: (shopId: number): Promise<ApiResponse<ProductCategory[]>> => {
    return mockApi.product.getProductCategories(shopId).then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  },

  getReviews: (shopId: number, page?: number, pageSize?: number): Promise<ApiResponse<{ list: Review[]; total: number }>> => {
    return mockApi.product.getReviews(shopId, page, pageSize).then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  }
}

export const cartApi = {
  getCartItems: (): Promise<ApiResponse<CartItem[]>> => {
    return mockApi.cart.getCartItems().then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  },

  addCartItem: (item: Omit<CartItem, 'id'>): Promise<ApiResponse<CartItem>> => {
    return mockApi.cart.addCartItem(item).then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  },

  updateCartItem: (id: number, quantity: number): Promise<ApiResponse<CartItem>> => {
    return mockApi.cart.updateCartItem(id, quantity).then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  },

  removeCartItem: (id: number): Promise<ApiResponse<boolean>> => {
    return mockApi.cart.removeCartItem(id).then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  },

  clearCart: (): Promise<ApiResponse<boolean>> => {
    return mockApi.cart.clearCart().then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  }
}

export const addressApi = {
  getAddresses: (): Promise<ApiResponse<Address[]>> => {
    return mockApi.address.getAddresses().then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  },

  getDefaultAddress: (): Promise<ApiResponse<Address | undefined>> => {
    return mockApi.address.getDefaultAddress().then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  },

  addAddress: (address: Omit<Address, 'id'>): Promise<ApiResponse<Address>> => {
    return mockApi.address.addAddress(address).then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  },

  updateAddress: (id: number, address: Partial<Address>): Promise<ApiResponse<Address>> => {
    return mockApi.address.updateAddress(id, address).then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  },

  deleteAddress: (id: number): Promise<ApiResponse<boolean>> => {
    return mockApi.address.deleteAddress(id).then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  }
}

export const orderApi = {
  getOrders: (status?: string): Promise<ApiResponse<Order[]>> => {
    return mockApi.order.getOrders(status).then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  },

  getOrderById: (id: number): Promise<ApiResponse<Order | undefined>> => {
    return mockApi.order.getOrderById(id).then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  },

  createOrder: (orderData: {
    shopId: number
    items: CartItem[]
    addressId: number
    remark?: string
    couponId?: number
  }): Promise<ApiResponse<Order>> => {
    return mockApi.order.createOrder(orderData).then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  },

  payOrder: (orderId: number): Promise<ApiResponse<boolean>> => {
    return mockApi.order.payOrder(orderId).then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  },

  cancelOrder: (orderId: number): Promise<ApiResponse<boolean>> => {
    return mockApi.order.cancelOrder(orderId).then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  },

  confirmOrder: (orderId: number): Promise<ApiResponse<boolean>> => {
    return mockApi.order.confirmOrder(orderId).then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  }
}

export const couponApi = {
  getCoupons: (status?: string): Promise<ApiResponse<Coupon[]>> => {
    return mockApi.coupon.getCoupons(status).then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  },

  getAvailableCoupons: (amount: number, shopId?: number): Promise<ApiResponse<Coupon[]>> => {
    return mockApi.coupon.getAvailableCoupons(amount, shopId).then(data => ({
      code: 200,
      message: 'success',
      data
    }))
  }
}
