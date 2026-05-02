import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useUserStore } from '@/stores/user'
import { userApi } from '@/api'

vi.mock('@/api', () => ({
  userApi: {
    login: vi.fn(),
    register: vi.fn(),
    getUserInfo: vi.fn()
  }
}))

describe('useUserStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('should initialize with correct defaults', () => {
    const store = useUserStore()
    expect(store.user).toBeNull()
    expect(store.isLoggedIn).toBe(false)
  })

  it('should update isLoggedIn when token exists', () => {
    localStorage.setItem('token', 'test-token')
    const store = useUserStore()
    expect(store.token).toBe('test-token')
    expect(store.isLoggedIn).toBe(true)
  })

  it('should login successfully', async () => {
    const mockUser = {
      id: 1,
      username: 'testuser',
      phone: '13800138000',
      avatar: 'test-avatar',
      nickname: '测试用户'
    }
    
    vi.mocked(userApi.login).mockResolvedValue({
      code: 200,
      message: 'success',
      data: {
        token: 'test-token-123',
        user: mockUser
      }
    })

    const store = useUserStore()
    const result = await store.login('13800138000', 'password123')

    expect(result).toBe(true)
    expect(store.user).toEqual(mockUser)
    expect(store.token).toBe('test-token-123')
    expect(localStorage.getItem('token')).toBe('test-token-123')
  })

  it('should return false when login fails', async () => {
    vi.mocked(userApi.login).mockResolvedValue({
      code: 401,
      message: 'error',
      data: null as any
    })

    const store = useUserStore()
    const result = await store.login('13800138000', 'wrong-password')

    expect(result).toBe(false)
    expect(store.user).toBeNull()
  })

  it('should register successfully', async () => {
    const mockUser = {
      id: 1,
      username: 'newuser',
      phone: '13900139000',
      avatar: 'test-avatar',
      nickname: '新用户'
    }
    
    vi.mocked(userApi.register).mockResolvedValue({
      code: 200,
      message: 'success',
      data: {
        token: 'test-token-456',
        user: mockUser
      }
    })

    const store = useUserStore()
    const result = await store.register('13900139000', 'password123', '123456')

    expect(result).toBe(true)
    expect(store.user).toEqual(mockUser)
    expect(store.token).toBe('test-token-456')
  })

  it('should logout correctly', () => {
    localStorage.setItem('token', 'test-token')
    const store = useUserStore()
    
    store.logout()

    expect(store.user).toBeNull()
    expect(store.token).toBeNull()
    expect(localStorage.getItem('token')).toBeNull()
  })
})
