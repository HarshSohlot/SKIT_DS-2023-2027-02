import api from './api';

/**
 * CareKart Core REST API Service (10% Integration Foundation)
 * Pre-wired to Spring Boot backend endpoints with seamless local fallback.
 */
export const foodService = {
  /**
   * Check Spring Boot server connectivity (/public/health/check)
   */
  async checkBackendHealth() {
    try {
      const response = await api.get('/public/health/check', { timeout: 2500 });
      return { online: true, message: response.data };
    } catch {
      return { online: false, message: 'Operating in local cache mode' };
    }
  },

  /**
   * Fetch all public food listings from Spring Boot (/public/testing)
   */
  async fetchDonations() {
    try {
      const response = await api.get('/public/testing', { timeout: 3500 });
      return { fromApi: true, data: response.data };
    } catch {
      return { fromApi: false, data: null };
    }
  },

  /**
   * Post new food donation request (/donor/post/donation/request)
   */
  async createDonation(foodItemPayload) {
    try {
      const response = await api.post('/donor/post/donation/request', foodItemPayload, {
        timeout: 4000,
      });
      return { synced: true, response: response.data };
    } catch {
      return { synced: false };
    }
  },
};
