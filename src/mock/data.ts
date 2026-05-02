import type { User, City, Category, Shop, ProductCategory, Address, Order, Coupon, Review } from '@/types'

export const mockUser: User = {
  id: 1,
  username: 'user123',
  phone: '13800138000',
  avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20icon%20simple%20flat%20design&image_size=square',
  nickname: '美食爱好者'
}

export const mockCities: City[] = [
  { id: 1, name: '北京', pinyin: 'beijing', hot: true },
  { id: 2, name: '上海', pinyin: 'shanghai', hot: true },
  { id: 3, name: '广州', pinyin: 'guangzhou', hot: true },
  { id: 4, name: '深圳', pinyin: 'shenzhen', hot: true },
  { id: 5, name: '杭州', pinyin: 'hangzhou', hot: true },
  { id: 6, name: '南京', pinyin: 'nanjing', hot: false },
  { id: 7, name: '苏州', pinyin: 'suzhou', hot: false },
  { id: 8, name: '成都', pinyin: 'chengdu', hot: true },
  { id: 9, name: '重庆', pinyin: 'chongqing', hot: true },
  { id: 10, name: '武汉', pinyin: 'wuhan', hot: false },
  { id: 11, name: '西安', pinyin: 'xian', hot: false },
  { id: 12, name: '天津', pinyin: 'tianjin', hot: false }
]

export const mockCategories: Category[] = [
  { id: 1, name: '美食', icon: '🍔' },
  { id: 2, name: '甜品饮品', icon: '🧋' },
  { id: 3, name: '超市便利', icon: '🏪' },
  { id: 4, name: '蔬菜水果', icon: '🥬' },
  { id: 5, name: '鲜花绿植', icon: '💐' },
  { id: 6, name: '医药健康', icon: '💊' },
  { id: 7, name: '宠物生活', icon: '🐱' },
  { id: 8, name: '更多', icon: '📦' }
]

export const mockShops: Shop[] = [
  {
    id: 1,
    name: '肯德基(国贸店)',
    logo: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=kfc%20logo%20icon%20fast%20food&image_size=square',
    rating: 4.8,
    ratingCount: 2345,
    deliveryTime: '30分钟',
    deliveryFee: 5,
    minOrderAmount: 20,
    distance: '1.2km',
    tags: ['快餐', '炸鸡', '汉堡'],
    promotion: '新用户立减10元',
    address: '北京市朝阳区建国门外大街1号国贸商城',
    phone: '010-12345678',
    businessHours: '08:00-22:00'
  },
  {
    id: 2,
    name: '麦当劳(三里屯店)',
    logo: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mcdonalds%20logo%20icon%20fast%20food&image_size=square',
    rating: 4.7,
    ratingCount: 1892,
    deliveryTime: '25分钟',
    deliveryFee: 4,
    minOrderAmount: 25,
    distance: '1.8km',
    tags: ['快餐', '汉堡', '薯条'],
    promotion: '满30减5',
    address: '北京市朝阳区三里屯路19号',
    phone: '010-87654321',
    businessHours: '07:00-23:00'
  },
  {
    id: 3,
    name: '海底捞火锅(王府井店)',
    logo: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotpot%20restaurant%20logo%20icon&image_size=square',
    rating: 4.9,
    ratingCount: 5678,
    deliveryTime: '45分钟',
    deliveryFee: 8,
    minOrderAmount: 100,
    distance: '2.5km',
    tags: ['火锅', '川菜', '服务好'],
    promotion: '新人专享8折',
    address: '北京市东城区王府井大街88号',
    phone: '010-11112222',
    businessHours: '10:00-22:00'
  },
  {
    id: 4,
    name: '喜茶(合生汇店)',
    logo: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=bubble%20tea%20shop%20logo%20icon&image_size=square',
    rating: 4.6,
    ratingCount: 3456,
    deliveryTime: '20分钟',
    deliveryFee: 3,
    minOrderAmount: 15,
    distance: '0.8km',
    tags: ['奶茶', '饮品', '网红'],
    promotion: '第二杯半价',
    address: '北京市朝阳区西大望路21号合生汇',
    phone: '010-33334444',
    businessHours: '10:00-22:00'
  },
  {
    id: 5,
    name: '必胜客(朝阳大悦城店)',
    logo: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=pizza%20hut%20logo%20icon&image_size=square',
    rating: 4.5,
    ratingCount: 2123,
    deliveryTime: '35分钟',
    deliveryFee: 6,
    minOrderAmount: 30,
    distance: '3.0km',
    tags: ['披萨', '意面', '西餐'],
    promotion: '满50减10',
    address: '北京市朝阳区朝阳北路101号朝阳大悦城',
    phone: '010-55556666',
    businessHours: '09:00-22:00'
  }
]

export const mockProductCategories: ProductCategory[] = [
  {
    id: 1,
    name: '热销推荐',
    products: [
      {
        id: 1,
        name: '香辣鸡腿堡',
        price: 18,
        originalPrice: 22,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=spicy%20chicken%20burger%20fast%20food&image_size=square',
        description: '香辣可口的鸡腿堡，配新鲜生菜和特制酱料',
        sales: 999,
        stock: 100,
        hasSpec: true,
        specs: [
          {
            id: 1,
            name: '套餐类型',
            options: [
              { id: 1, name: '单人餐', price: 0, stock: 50 },
              { id: 2, name: '双人餐', price: 20, stock: 30 }
            ]
          },
          {
            id: 2,
            name: '饮料选择',
            options: [
              { id: 3, name: '可乐', price: 0, stock: 100 },
              { id: 4, name: '雪碧', price: 0, stock: 80 },
              { id: 5, name: '橙汁', price: 5, stock: 50 }
            ]
          }
        ]
      },
      {
        id: 2,
        name: '全家桶',
        price: 88,
        originalPrice: 128,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=kfc%20family%20bucket%20fried%20chicken&image_size=square',
        description: '包含8块炸鸡、4份小食、4杯饮料',
        sales: 567,
        stock: 20,
        hasSpec: false
      }
    ]
  },
  {
    id: 2,
    name: '汉堡',
    products: [
      {
        id: 3,
        name: '奥尔良烤鸡腿堡',
        price: 19,
        originalPrice: 23,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=orleans%20grilled%20chicken%20burger&image_size=square',
        description: '奥尔良风味烤鸡腿，肉质鲜嫩',
        sales: 888,
        stock: 80,
        hasSpec: false
      },
      {
        id: 4,
        name: '双层牛肉堡',
        price: 25,
        originalPrice: 30,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=double%20beef%20burger%20cheese&image_size=square',
        description: '双层牛肉饼，配芝士和生菜',
        sales: 666,
        stock: 60,
        hasSpec: false
      }
    ]
  },
  {
    id: 3,
    name: '小食',
    products: [
      {
        id: 5,
        name: '薯条(大)',
        price: 12,
        originalPrice: 15,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=french%20fries%20large%20portion&image_size=square',
        description: '金黄酥脆的大份薯条',
        sales: 1234,
        stock: 200,
        hasSpec: false
      },
      {
        id: 6,
        name: '鸡翅(4块)',
        price: 16,
        originalPrice: 20,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fried%20chicken%20wings%204%20pieces&image_size=square',
        description: '外酥里嫩的香辣鸡翅',
        sales: 999,
        stock: 150,
        hasSpec: false
      }
    ]
  },
  {
    id: 4,
    name: '饮料',
    products: [
      {
        id: 7,
        name: '百事可乐(大杯)',
        price: 8,
        originalPrice: 10,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=pepsi%20cola%20large%20cup&image_size=square',
        description: '冰爽百事可乐，畅饮必备',
        sales: 2000,
        stock: 500,
        hasSpec: false
      },
      {
        id: 8,
        name: '九珍果汁',
        price: 10,
        originalPrice: 12,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fruit%20juice%20orange%20drink&image_size=square',
        description: '九种水果混合果汁，营养丰富',
        sales: 888,
        stock: 300,
        hasSpec: false
      }
    ]
  }
]

export const mockAddresses: Address[] = [
  {
    id: 1,
    name: '张三',
    phone: '13800138001',
    province: '北京市',
    city: '北京市',
    district: '朝阳区',
    detail: '建国路88号SOHO现代城A座1201室',
    isDefault: true
  },
  {
    id: 2,
    name: '李四',
    phone: '13900139002',
    province: '北京市',
    city: '北京市',
    district: '海淀区',
    detail: '中关村大街1号科技大厦B座508室',
    isDefault: false
  }
]

export const mockOrders: Order[] = [
  {
    id: 1,
    orderNo: 'FD202401150001',
    shopId: 1,
    shopName: '肯德基(国贸店)',
    shopLogo: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=kfc%20logo%20icon%20fast%20food&image_size=square',
    status: 'completed',
    statusText: '已完成',
    createTime: '2024-01-15 12:30:00',
    totalAmount: 68,
    discountAmount: 10,
    deliveryFee: 5,
    payAmount: 63,
    items: [
      {
        id: 1,
        productId: 1,
        productName: '香辣鸡腿堡',
        productImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=spicy%20chicken%20burger%20fast%20food&image_size=square',
        price: 18,
        quantity: 2,
        specs: '单人餐 + 可乐'
      },
      {
        id: 2,
        productId: 5,
        productName: '薯条(大)',
        productImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=french%20fries%20large%20portion&image_size=square',
        price: 12,
        quantity: 1
      }
    ],
    address: {
      id: 1,
      name: '张三',
      phone: '13800138001',
      province: '北京市',
      city: '北京市',
      district: '朝阳区',
      detail: '建国路88号SOHO现代城A座1201室',
      isDefault: true
    },
    remark: '不要辣，谢谢'
  },
  {
    id: 2,
    orderNo: 'FD202401160002',
    shopId: 4,
    shopName: '喜茶(合生汇店)',
    shopLogo: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=bubble%20tea%20shop%20logo%20icon&image_size=square',
    status: 'shipping',
    statusText: '配送中',
    createTime: '2024-01-16 14:20:00',
    totalAmount: 45,
    discountAmount: 5,
    deliveryFee: 3,
    payAmount: 43,
    items: [
      {
        id: 3,
        productId: 7,
        productName: '多肉葡萄',
        productImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=grape%20bubble%20tea%20drink&image_size=square',
        price: 25,
        quantity: 1,
        specs: '少冰 + 半糖'
      },
      {
        id: 4,
        productId: 8,
        productName: '芝芝莓莓',
        productImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=strawberry%20cheese%20tea%20drink&image_size=square',
        price: 23,
        quantity: 1,
        specs: '正常冰 + 正常糖'
      }
    ],
    address: {
      id: 1,
      name: '张三',
      phone: '13800138001',
      province: '北京市',
      city: '北京市',
      district: '朝阳区',
      detail: '建国路88号SOHO现代城A座1201室',
      isDefault: true
    },
    remark: ''
  }
]

export const mockCoupons: Coupon[] = [
  {
    id: 1,
    name: '新用户专享券',
    discount: 15,
    minAmount: 50,
    validStartTime: '2024-01-01 00:00:00',
    validEndTime: '2024-12-31 23:59:59',
    status: 'unused'
  },
  {
    id: 2,
    name: '满30减5',
    discount: 5,
    minAmount: 30,
    validStartTime: '2024-01-01 00:00:00',
    validEndTime: '2024-06-30 23:59:59',
    status: 'unused'
  },
  {
    id: 3,
    name: '肯德基专享券',
    discount: 10,
    minAmount: 40,
    validStartTime: '2024-01-01 00:00:00',
    validEndTime: '2024-03-31 23:59:59',
    status: 'used',
    shopId: 1
  }
]

export const mockReviews: Review[] = [
  {
    id: 1,
    userId: 1,
    username: '美食爱好者',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20icon%20simple%20flat%20design&image_size=square',
    rating: 5,
    content: '味道很好，配送也很快，强烈推荐香辣鸡腿堡！',
    images: [
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=delicious%20burger%20food%20photo&image_size=square',
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=french%20fries%20crispy%20photo&image_size=square'
    ],
    createTime: '2024-01-15 13:30:00',
    reply: '感谢您的好评，我们会继续努力！',
    replyTime: '2024-01-15 14:00:00'
  },
  {
    id: 2,
    userId: 2,
    username: '吃货小王',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=young%20man%20avatar%20icon&image_size=square',
    rating: 4,
    content: '整体不错，就是薯条稍微有点软，其他都很好。',
    images: [],
    createTime: '2024-01-14 18:45:00'
  }
]
