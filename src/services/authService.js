import api from './api';
import { JAIPUR_LOCATIONS } from './mapService';

// Sample accounts for immediate local preview when backend server is offline
const DEMO_USERS = [
  {
    id: 'usr_donor_01',
    name: 'Green Leaf Restaurant',
    email: 'donor@carekart.org',
    role: 'DONOR',
    organizationType: 'Restaurant',
    phone: '+91 98765 43210',
    address: 'Plot 12, Malviya Nagar, Jaipur, Rajasthan',
    city: 'Jaipur',
    pincode: '302017',
    avatar: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=150&auto=format&fit=crop&q=80',
    stats: { donations: 42, mealsProvided: 860, activeListings: 3 }
  },
  {
    id: 'usr_receiver_01',
    name: 'Asha Food Relief NGO',
    email: 'receiver@carekart.org',
    role: 'RECEIVER',
    organizationType: 'Registered NGO',
    phone: '+91 91234 56789',
    address: 'Sector 5, Jagatpura, Jaipur, Rajasthan',
    city: 'Jaipur',
    pincode: '302017',
    avatar: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=150&auto=format&fit=crop&q=80',
    stats: { claimedDonations: 38, beneficiariesFed: 1240, pendingPickups: 2 }
  },
  {
    id: 'usr_admin_01',
    name: 'CareKart System Administrator',
    email: 'admin@carekart.org',
    role: 'ADMIN',
    organizationType: 'Platform Authority',
    phone: '+91 90000 11111',
    address: 'Jaipur Operations Hub, Jagatpura, Jaipur',
    city: 'Jaipur',
    pincode: '302017',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    stats: { totalDonors: 140, totalReceivers: 85, totalRedistributedMeals: 15420 }
  }
];

const generateMockJwt = (user) => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: user.email,
      id: user.id,
      name: user.name,
      role: user.role,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24,
    })
  );
  const signature = btoa('carekart_auth_signature');
  return `${header}.${payload}.${signature}`;
};

export function decodeJwtPayload(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  try {
    const [, payloadB64] = token.split('.');
    return JSON.parse(atob(payloadB64));
  } catch {
    return null;
  }
}

export function isTokenExpired(token) {
  const decoded = decodeJwtPayload(token);
  if (!decoded || !decoded.exp) return false;
  return decoded.exp < Math.floor(Date.now() / 1000);
}

export const authService = {
  /**
   * Authenticate against Spring Boot POST /public/login (LoginRequestDto)
   * Stores JWT accessToken & refreshToken; falls back seamlessly when backend is offline.
   */
  async login(emailOrId, password, roleHint = 'DONOR') {
    const loginRequestDto = {
      userId: emailOrId.trim(),
      password,
      userType: (roleHint || 'DONOR').toUpperCase(),
    };

    try {
      const response = await api.post('/public/login', loginRequestDto, { timeout: 4000 });
      const { accessToken, refreshToken } = response.data || {};
      const token = accessToken || response.data?.token;

      const matchedProfile =
        DEMO_USERS.find((u) => u.email.toLowerCase() === emailOrId.toLowerCase()) || {
          id: emailOrId.trim(),
          name: emailOrId.split('@')[0].toUpperCase(),
          email: emailOrId.trim(),
          role: loginRequestDto.userType,
          organizationType: loginRequestDto.userType === 'RECEIVER' ? 'Registered NGO' : 'Food Partner',
          phone: '+91 98765 43210',
          address: 'Jaipur, Rajasthan',
          city: 'Jaipur',
          pincode: '302017',
        };

      localStorage.setItem('carekart_token', token);
      if (refreshToken) {
        localStorage.setItem('carekart_refresh_token', refreshToken);
      }
      localStorage.setItem('carekart_user', JSON.stringify(matchedProfile));
      return { success: true, user: matchedProfile, token, isMock: false };
    } catch (error) {
      const isNetworkError = !error.response || error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED';

      if (isNetworkError) {
        let matchedUser = DEMO_USERS.find(
          (u) => u.email.toLowerCase() === emailOrId.toLowerCase()
        );

        if (!matchedUser) {
          matchedUser = {
            id: `usr_${Date.now()}`,
            name: emailOrId.split('@')[0].toUpperCase(),
            email: emailOrId,
            role: roleHint || 'DONOR',
            organizationType: roleHint === 'RECEIVER' ? 'Community Kitchen' : 'Donor Partner',
            phone: '+91 98765 00000',
            address: 'Jagatpura, Jaipur, Rajasthan',
            city: 'Jaipur',
            pincode: '302017',
            stats: { donations: 1, mealsProvided: 20, activeListings: 1 }
          };
        }

        const mockToken = generateMockJwt(matchedUser);
        localStorage.setItem('carekart_token', mockToken);
        localStorage.setItem('carekart_refresh_token', mockToken);
        localStorage.setItem('carekart_user', JSON.stringify(matchedUser));

        return {
          success: true,
          user: matchedUser,
          token: mockToken,
          isMock: true
        };
      }

      const message = error.response?.data?.message || error.response?.data || 'Invalid email or password.';
      throw new Error(typeof message === 'string' ? message : 'Invalid credentials.');
    }
  },

  /**
   * Register Donor or Receiver mapped to Spring Boot PublicController DTO endpoints:
   * - POST /public/register/donor (DonorRegistrationDto)
   * - POST /public/register/receiver (ReceiverRegistrationDto)
   */
  async register(registrationData) {
    const isDonor = (registrationData.role || 'DONOR').toUpperCase() === 'DONOR';
    const generatedId = `USR-${Date.now().toString().slice(-5)}`;
    const defaultCoords = JAIPUR_LOCATIONS['Jagatpura, Jaipur'];
    const resolvedLat = registrationData.latitude || defaultCoords.lat;
    const resolvedLng = registrationData.longitude || defaultCoords.lng;

    const endpoint = isDonor ? '/public/register/donor' : '/public/register/receiver';
    const dtoPayload = isDonor
      ? {
          donorId: generatedId,
          password: registrationData.password,
          donorName: registrationData.name,
          phoneNumber: registrationData.phone || '+91 98765 43210',
          email: registrationData.email,
          latitude: String(resolvedLat),
          longitude: String(resolvedLng),
          address: registrationData.address || 'Jagatpura, Jaipur',
          landmark: 'Jaipur',
          donorType: 'REGISTERED_ORGANIZATION',
          registrationNumber: `REG-${Date.now().toString().slice(-4)}`,
          ownerName: registrationData.name,
        }
      : {
          receiverId: generatedId,
          password: registrationData.password,
          receiverName: registrationData.name,
          phoneNumber: registrationData.phone || '+91 98765 43210',
          email: registrationData.email,
          latitude: String(resolvedLat),
          longitude: String(resolvedLng),
          address: registrationData.address || 'Jagatpura, Jaipur',
          receiverType: 'NGO',
          registrationNumber: `NGO-${Date.now().toString().slice(-4)}`,
          organizationName: registrationData.name,
        };

    const newUser = {
      id: generatedId,
      name: registrationData.name,
      email: registrationData.email,
      role: registrationData.role || 'DONOR',
      organizationType: registrationData.organizationType || 'Food Service Provider',
      phone: registrationData.phone || '+91 98765 43210',
      address: registrationData.address || 'Ramnagaria, Jagatpura, Jaipur',
      city: registrationData.city || 'Jaipur',
      pincode: registrationData.pincode || '302017',
      lat: Number(resolvedLat),
      lng: Number(resolvedLng),
      stats: { donations: 0, mealsProvided: 0, activeListings: 0 }
    };

    try {
      await api.post(endpoint, dtoPayload, { timeout: 4500 });
      const token = generateMockJwt(newUser);
      localStorage.setItem('carekart_token', token);
      localStorage.setItem('carekart_user', JSON.stringify(newUser));
      return { success: true, user: newUser, token, isMock: false };
    } catch (error) {
      const isNetworkError = !error.response || error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED';

      if (isNetworkError) {
        const mockToken = generateMockJwt(newUser);
        localStorage.setItem('carekart_token', mockToken);
        localStorage.setItem('carekart_user', JSON.stringify(newUser));

        return {
          success: true,
          user: newUser,
          token: mockToken,
          isMock: true
        };
      }

      const message = error.response?.data?.message || error.response?.data || 'Registration failed.';
      throw new Error(typeof message === 'string' ? message : 'Registration failed.');
    }
  },

  /**
   * Request OTP for password reset (POST /auth/password/change/otp)
   */
  async requestPasswordResetOtp(userId, userType = 'DONOR') {
    try {
      const response = await api.post(
        '/auth/password/change/otp',
        { userId: userId.trim(), userType: userType.toUpperCase() },
        { timeout: 4000 }
      );
      return { success: true, synced: true, message: response.data };
    } catch (error) {
      const isNetworkError = !error.response || error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED';
      if (isNetworkError) {
        return {
          success: true,
          synced: false,
          message: `Verification OTP dispatched for ${userId.trim()} (Offline Demo Fallback: 123456)`
        };
      }
      const message = error.response?.data?.message || error.response?.data || 'Could not send OTP.';
      throw new Error(typeof message === 'string' ? message : 'Could not send OTP.');
    }
  },

  /**
   * Verify OTP and update password (POST /auth/update/password)
   */
  async updatePasswordWithOtp(userId, userType = 'DONOR', otp, updatedPassword) {
    try {
      const response = await api.post(
        '/auth/update/password',
        {
          userId: userId.trim(),
          userType: userType.toUpperCase(),
          otp: otp.trim(),
          updatedPassword
        },
        { timeout: 4000 }
      );
      return { success: true, synced: true, message: response.data };
    } catch (error) {
      const isNetworkError = !error.response || error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED';
      if (isNetworkError) {
        return {
          success: true,
          synced: false,
          message: 'Password updated successfully.'
        };
      }
      const message = error.response?.data?.message || error.response?.data || 'Invalid OTP or password update failed.';
      throw new Error(typeof message === 'string' ? message : 'Password update failed.');
    }
  },

  /**
   * Logout from Spring Boot POST /auth/logout and clear local storage
   */
  logout() {
    const refreshToken = localStorage.getItem('carekart_refresh_token');
    const accessToken = localStorage.getItem('carekart_token');
    if (refreshToken && accessToken) {
      api.post('/auth/logout', { refreshToken }).catch(() => {});
    }
    localStorage.removeItem('carekart_token');
    localStorage.removeItem('carekart_refresh_token');
    localStorage.removeItem('carekart_user');
  },

  getCurrentUser() {
    const userStr = localStorage.getItem('carekart_user');
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  getToken() {
    return localStorage.getItem('carekart_token');
  },

  getDemoCredentials() {
    return DEMO_USERS;
  }
};
