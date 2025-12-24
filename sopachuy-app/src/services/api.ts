const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: any
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

class ApiService {
  private refreshTokenPromise: Promise<string> | null = null

  private async refreshAccessToken(): Promise<string> {
    const refreshToken = localStorage.getItem('sopachuy_refresh_token')
    
    if (!refreshToken) {
      throw new ApiError('No refresh token available', 401)
    }

    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    })

    if (!response.ok) {
      localStorage.removeItem('sopachuy_token')
      localStorage.removeItem('sopachuy_refresh_token')
      localStorage.removeItem('sopachuy_user')
      window.location.href = '/login'
      throw new ApiError('Session expired', 401)
    }

    const data = await response.json()
    localStorage.setItem('sopachuy_token', data.accessToken)
    return data.accessToken
  }

  private async request(endpoint: string, options: RequestInit = {}, retry = true) {
    const url = `${API_BASE_URL}${endpoint}`
    const token = localStorage.getItem('sopachuy_token')
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
      ...options,
    }

    try {
      const response = await fetch(url, config)
      
      // Si el token expiró, intentar renovarlo
      if (response.status === 403 && retry) {
        if (!this.refreshTokenPromise) {
          this.refreshTokenPromise = this.refreshAccessToken()
        }
        
        try {
          await this.refreshTokenPromise
          this.refreshTokenPromise = null
          return this.request(endpoint, options, false)
        } catch (refreshError) {
          this.refreshTokenPromise = null
          throw refreshError
        }
      }

      const data = await response.json()

      if (!response.ok) {
        throw new ApiError(
          data.error || `HTTP error! status: ${response.status}`,
          response.status,
          data.details
        )
      }

      return data
    } catch (error) {
      if (error instanceof ApiError) {
        throw error
      }
      
      console.error('API request failed:', error)
      throw new ApiError(
        'Network error or server unavailable',
        0,
        error
      )
    }
  }

  async get(endpoint: string) {
    return this.request(endpoint)
  }

  async post(endpoint: string, data: any) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async put(endpoint: string, data: any) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async delete(endpoint: string) {
    return this.request(endpoint, {
      method: 'DELETE',
    })
  }

  async logout() {
    const refreshToken = localStorage.getItem('sopachuy_refresh_token')
    
    try {
      await this.post('/auth/logout', { refreshToken })
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      localStorage.removeItem('sopachuy_token')
      localStorage.removeItem('sopachuy_refresh_token')
      localStorage.removeItem('sopachuy_user')
    }
  }
}

export const apiService = new ApiService()