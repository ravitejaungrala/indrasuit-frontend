import api from './api'; // Import your configured api instance

// Constants (You were right to include these!)
const TOKEN_KEY = 'token';
const USER_KEY = 'user';
const TOKEN_REFRESH_INTERVAL = 24 * 60 * 60 * 1000; // Refresh every 24 hours

class TokenManager {
  constructor() {
    this.refreshTimer = null;
    this.init();
  }

  init() {
    const token = this.getToken();
    if (token) {
      this.startAutoRefresh();
    }
  }

  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  getUser() {
    const userStr = localStorage.getItem(USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  }

  setToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
    this.startAutoRefresh();
  }

  setUser(user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  clearAuth() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.stopAutoRefresh();
  }

  async refreshToken() {
    try {
      const token = this.getToken();
      if (!token) {
        console.log('No token to refresh');
        return false;
      }

      console.log('Refreshing token...');
      // Use the configured api instance (not axios directly)
      const response = await api.post('/auth/refresh-token', {
        token
      });

      if (response.data.token) {
        this.setToken(response.data.token);
        if (response.data.user) {
          this.setUser(response.data.user);
        }
        console.log('Token refreshed successfully');
        return true;
      }

      return false;
    } catch (error) {
      console.error('Token refresh failed:', error);
      if (error.response?.status === 401 || error.response?.status === 404) {
        this.clearAuth();
        window.location.href = '/login';
      }
      return false;
    }
  }

  async verifyToken() {
    try {
      const token = this.getToken();
      if (!token) return false;

      // Use the configured api instance
      const response = await api.post('/auth/verify-token', {
        token
      });

      return response.data.valid;
    } catch (error) {
      console.error('Token verification failed:', error);
      return false;
    }
  }

  startAutoRefresh() {
    this.stopAutoRefresh();
    
    // Refresh token every 24 hours (using the constant)
    this.refreshTimer = setInterval(() => {
      this.refreshToken();
    }, TOKEN_REFRESH_INTERVAL);
  }

  stopAutoRefresh() {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = null;
    }
  }

  isTokenExpired() {
    const token = this.getToken();
    if (!token) return true;
    
    try {
      // JWT tokens have 3 parts separated by dots
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiry = payload.exp * 1000; // Convert to milliseconds
      return Date.now() > expiry;
    } catch (error) {
      console.error('Error checking token expiry:', error);
      return true;
    }
  }

  getTokenExpiryTime() {
    const token = this.getToken();
    if (!token) return null;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000; // Return in milliseconds
    } catch (error) {
      console.error('Error getting token expiry:', error);
      return null;
    }
  }

  getTokenRemainingTime() {
    const expiry = this.getTokenExpiryTime();
    if (!expiry) return 0;
    
    return expiry - Date.now();
  }

  // Optional: Start auto-refresh with safety margin (e.g., 5 minutes before expiry)
  startSmartAutoRefresh() {
    this.stopAutoRefresh();
    
    const remainingTime = this.getTokenRemainingTime();
    const safetyMargin = 5 * 60 * 1000; // 5 minutes
    
    if (remainingTime > safetyMargin) {
      // Schedule refresh 5 minutes before token expires
      const refreshTime = remainingTime - safetyMargin;
      
      console.log(`Token will refresh in ${Math.round(refreshTime / 60000)} minutes`);
      
      this.refreshTimer = setTimeout(() => {
        this.refreshToken();
        // After first refresh, continue with regular 24-hour intervals
        this.startAutoRefresh();
      }, refreshTime);
    } else {
      // Token is about to expire or already expired, refresh immediately
      console.log('Token about to expire, refreshing now...');
      this.refreshToken();
      this.startAutoRefresh();
    }
  }

  setupAxiosInterceptor() {
    // No need to set up interceptors here since api.js already handles them
    console.log('TokenManager: Using centralized api.js interceptors');
  }
}

// Export constants for use elsewhere if needed
export { TOKEN_KEY, USER_KEY, TOKEN_REFRESH_INTERVAL };

const tokenManager = new TokenManager();
export default tokenManager;