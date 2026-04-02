import axios, { AxiosError, AxiosInstance } from 'axios'
import { API_BASE } from './constants'

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    // Get token from localStorage (client-side) or cookies (server-side)
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    // Log error for debugging
    if (error.code === 'ERR_NETWORK' || error.message.includes('Network Error')) {
      console.error('Network error - is the backend running?', error)
    } else {
      console.error('API error:', error.response?.status, error.response?.data)
    }
    
    if (error.response?.status === 401) {
      // Unauthorized - clear token
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token')
        // Don't redirect if we're on user-facing pages or login pages
        const publicPages = ['/vote', '/history', '/dashboard', '/admin/dashboard', '/login', '/admin/login', '/']
        const isPublicPage = publicPages.some(page => window.location.pathname === page || window.location.pathname.startsWith(page))
        if (!isPublicPage) {
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(error)
  }
)

export default api

// API methods
export const authAPI = {
  login: async (email: string, password: string) => {
    const formData = new FormData()
    formData.append('username', email)
    formData.append('password', password)
    const response = await api.post('/auth/login', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
  },
  loginJson: async (email: string, password: string) => {
    const response = await api.post('/auth/login-json', { email, password })
    return response.data
  },
  getMe: async () => {
    const response = await api.get('/auth/me')
    return response.data
  },
}

export const menuAPI = {
  getTodayMenu: async () => {
    const response = await api.get('/menu/today')
    return response.data
  },
}

export const voteAPI = {
  submitVote: async (dailyMenuId: number, foodItemId: number) => {
    const response = await api.post('/votes', {
      daily_menu_id: dailyMenuId,
      food_item_id: foodItemId,
    })
    return response.data
  },
  getMyVote: async () => {
    const response = await api.get('/votes/my-vote')
    return response.data
  },
  checkRatingRequired: async () => {
    const response = await api.get('/votes/check-rating-required')
    return response.data
  },
}

export const requestAPI = {
  submitRequest: async (dailyMenuId: number, foodItemId?: number, specialRequest?: string) => {
    const response = await api.post('/requests', {
      daily_menu_id: dailyMenuId,
      food_item_id: foodItemId,
      special_request: specialRequest,
    })
    return response.data
  },
  getMyRequests: async () => {
    const response = await api.get('/requests/my-requests')
    return response.data
  },
}

export const ratingAPI = {
  submitRating: async (dailyMenuId: number, foodItemId: number, rating: number, review?: string) => {
    const response = await api.post('/ratings', {
      daily_menu_id: dailyMenuId,
      food_item_id: foodItemId,
      rating,
      review,
    })
    return response.data
  },
  getPreviousRatings: async () => {
    const response = await api.get('/ratings/previous')
    return response.data
  },
  checkRatingStatus: async () => {
    const response = await api.get('/ratings/check')
    return response.data
  },
}

export const adminAPI = {
  getDashboardStats: async () => {
    const response = await api.get('/admin/dashboard')
    return response.data
  },
  getFoodQuantities: async (dailyMenuId: number) => {
    const response = await api.get(`/admin/food-quantities/${dailyMenuId}`)
    return response.data
  },
  // Food items
  getFoods: async () => {
    const response = await api.get('/admin/foods')
    return response.data
  },
  getFood: async (id: number) => {
    const response = await api.get(`/admin/foods/${id}`)
    return response.data
  },
  createFood: async (data: any) => {
    const response = await api.post('/admin/foods', data)
    return response.data
  },
  updateFood: async (id: number, data: any) => {
    const response = await api.put(`/admin/foods/${id}`, data)
    return response.data
  },
  deleteFood: async (id: number) => {
    await api.delete(`/admin/foods/${id}`)
  },
  // Caterers
  getCaterers: async () => {
    const response = await api.get('/admin/caterers')
    return response.data
  },
  getCaterer: async (id: number) => {
    const response = await api.get(`/admin/caterers/${id}`)
    return response.data
  },
  createCaterer: async (data: any) => {
    const response = await api.post('/admin/caterers', data)
    return response.data
  },
  updateCaterer: async (id: number, data: any) => {
    const response = await api.put(`/admin/caterers/${id}`, data)
    return response.data
  },
  deleteCaterer: async (id: number) => {
    await api.delete(`/admin/caterers/${id}`)
  },
  // Menus
  getMenus: async () => {
    const response = await api.get('/admin/menus')
    return response.data
  },
  getMenu: async (id: number) => {
    const response = await api.get(`/admin/menus/${id}`)
    return response.data
  },
  createMenu: async (data: any) => {
    const response = await api.post('/admin/menus', data)
    return response.data
  },
  updateMenu: async (id: number, data: any) => {
    const response = await api.put(`/admin/menus/${id}`, data)
    return response.data
  },
  deleteMenu: async (id: number) => {
    await api.delete(`/admin/menus/${id}`)
  },
  // Analytics
  getAnalytics: async (startDate: string, endDate: string) => {
    const response = await api.get('/admin/analytics', {
      params: { start_date: startDate, end_date: endDate },
    })
    return response.data
  },
  // Users
  getUsers: async () => {
    const response = await api.get('/admin/users')
    return response.data
  },
  getUser: async (id: number) => {
    const response = await api.get(`/admin/users/${id}`)
    return response.data
  },
  createUser: async (data: any) => {
    const response = await api.post('/admin/users', data)
    return response.data
  },
  updateUser: async (id: number, data: any) => {
    const response = await api.put(`/admin/users/${id}`, data)
    return response.data
  },
  deleteUser: async (id: number) => {
    await api.delete(`/admin/users/${id}`)
  },
}
