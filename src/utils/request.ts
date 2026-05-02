import axios from 'axios'
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'

const service: AxiosInstance = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
})

service.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

service.interceptors.response.use(
  (response: AxiosResponse) => {
    const res = response.data
    if (res.code === 200) {
      return res
    } else {
      return Promise.reject(new Error(res.message || '请求失败'))
    }
  },
  (error) => {
    return Promise.reject(error)
  }
)

export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

export function request<T = any>(config: AxiosRequestConfig): Promise<ApiResponse<T>> {
  return service.request<any, ApiResponse<T>>(config)
}

export function get<T = any>(url: string, params?: any): Promise<ApiResponse<T>> {
  return request<T>({ method: 'GET', url, params })
}

export function post<T = any>(url: string, data?: any): Promise<ApiResponse<T>> {
  return request<T>({ method: 'POST', url, data })
}

export function put<T = any>(url: string, data?: any): Promise<ApiResponse<T>> {
  return request<T>({ method: 'PUT', url, data })
}

export function del<T = any>(url: string, params?: any): Promise<ApiResponse<T>> {
  return request<T>({ method: 'DELETE', url, params })
}

export default service
