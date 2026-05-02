export interface User {
  id: number
  username: string
  phone: string
  avatar: string
  nickname: string
}

export interface City {
  id: number
  name: string
  pinyin: string
  hot: boolean
}

export interface Category {
  id: number
  name: string
  icon: string
}

export interface Shop {
  id: number
  name: string
  logo: string
  rating: number
  ratingCount: number
  deliveryTime: string
  deliveryFee: number
  minOrderAmount: number
  distance: string
  tags: string[]
  promotion: string
  address: string
  phone: string
  businessHours: string
}

export interface ProductCategory {
  id: number
  name: string
  products: Product[]
}

export interface Product {
  id: number
  name: string
  price: number
  originalPrice: number
  image: string
  description: string
  sales: number
  stock: number
  specs?: ProductSpec[]
  hasSpec: boolean
}

export interface ProductSpec {
  id: number
  name: string
  options: SpecOption[]
}

export interface SpecOption {
  id: number
  name: string
  price: number
  stock: number
}

export interface CartItem {
  id: number
  productId: number
  productName: string
  productImage: string
  price: number
  quantity: number
  specs?: string
  specIds?: number[]
  shopId: number
  shopName: string
}

export interface Address {
  id: number
  name: string
  phone: string
  province: string
  city: string
  district: string
  detail: string
  isDefault: boolean
}

export interface Order {
  id: number
  orderNo: string
  shopId: number
  shopName: string
  shopLogo: string
  status: OrderStatus
  statusText: string
  createTime: string
  totalAmount: number
  discountAmount: number
  deliveryFee: number
  payAmount: number
  items: OrderItem[]
  address: Address
  remark: string
}

export type OrderStatus = 'pending' | 'paid' | 'preparing' | 'shipping' | 'completed' | 'cancelled'

export interface OrderItem {
  id: number
  productId: number
  productName: string
  productImage: string
  price: number
  quantity: number
  specs?: string
}

export interface Coupon {
  id: number
  name: string
  discount: number
  minAmount: number
  validStartTime: string
  validEndTime: string
  status: 'unused' | 'used' | 'expired'
  shopId?: number
}

export interface Review {
  id: number
  userId: number
  username: string
  avatar: string
  rating: number
  content: string
  images: string[]
  createTime: string
  reply?: string
  replyTime?: string
}
