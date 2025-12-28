/**
 * API Client for Trading Journal Backend
 * 
 * This file provides a centralized API client that communicates with the backend.
 * Update NEXT_PUBLIC_API_URL in your .env file to point to your backend server.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'

class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }))
      throw new Error(error.error || `HTTP error! status: ${response.status}`)
    }

    return response.json()
  }

  // Auth endpoints
  async login(email: string, password: string) {
    return this.request<{ token: string; user: any }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
  }

  async signup(data: {
    email: string
    password: string
    name: string
    experienceLevel?: string
    baseCurrency?: string
    timezone?: string
    riskPreference?: string
  }) {
    return this.request<{ token: string; user: any }>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async getMe() {
    return this.request<{ user: any }>('/api/auth/me')
  }

  async logout() {
    return this.request<{ message: string }>('/api/auth/logout', {
      method: 'POST',
    })
  }

  // Trades endpoints
  async getTrades(limit = 10, offset = 0) {
    return this.request<{ trades: any[] }>(`/api/trades?limit=${limit}&offset=${offset}`)
  }

  async createTrade(data: any) {
    return this.request<{ trade: any }>('/api/trades', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  // Strategies endpoints
  async getStrategies() {
    return this.request<{ strategies: any[] }>('/api/strategies')
  }

  async createStrategy(data: any) {
    return this.request<{ strategy: any }>('/api/strategies', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async getStrategy(id: string) {
    return this.request<{ strategy: any }>(`/api/strategies/${id}`)
  }

  async updateStrategy(id: string, data: any) {
    return this.request<{ strategy: any }>(`/api/strategies/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
  }

  async deleteStrategy(id: string) {
    return this.request<{ success: boolean }>(`/api/strategies/${id}`, {
      method: 'DELETE',
    })
  }

  // Setups endpoints
  async getSetups() {
    return this.request<{ setups: any[] }>('/api/setups')
  }

  async getInstruments() {
    return this.request<{ instruments: any[] }>('/api/instruments')
  }

  async createSetup(data: any) {
    return this.request<{ setup: any }>('/api/setups', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async getSetup(id: string) {
    return this.request<{ setup: any }>(`/api/setups/${id}`)
  }

  // Account endpoints
  async getDefaultAccount() {
    return this.request<any>('/api/account/default')
  }

  // Analytics endpoints
  async getAnalyticsOverview() {
    return this.request<any>('/api/analytics/overview')
  }

  // Preferences endpoints
  async getPreferences() {
    return this.request<{
      profile: {
        id: string
        email: string
        name: string | null
        experienceLevel: string | null
        baseCurrency: string
        timezone: string
        riskPreference: string | null
        preferredMarkets: string[]
        brokers: string[]
        createdAt: string
      }
      preferences: {
        id: string
        theme: string
        language: string
        currency: string
        dateFormat: string
        timeFormat: string
        notificationsEnabled: boolean
        emailNotifications: boolean
        tradeAlertsEnabled: boolean
        dailyDigest: boolean
        weeklyReviewReminder: boolean
        timezone: string
      }
    }>('/api/preferences')
  }

  async updateProfile(data: {
    name?: string
    experienceLevel?: string
    baseCurrency?: string
    timezone?: string
    riskPreference?: string
    preferredMarkets?: string[]
    brokers?: string[]
  }) {
    return this.request<{ message: string; profile: any }>('/api/preferences/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async updatePreferences(data: {
    theme?: string
    language?: string
    currency?: string
    dateFormat?: string
    timeFormat?: string
    notificationsEnabled?: boolean
    emailNotifications?: boolean
    tradeAlertsEnabled?: boolean
    dailyDigest?: boolean
    weeklyReviewReminder?: boolean
    timezone?: string
  }) {
    return this.request<{ message: string; preferences: any }>('/api/preferences/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }
}

export const api = new ApiClient(API_URL)

