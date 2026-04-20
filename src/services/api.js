import axios from 'axios';

export const AUTH_TOKEN_STORAGE_KEY = 'token';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const canUseBrowserStorage = typeof window !== 'undefined';

const formatTokenPreview = (token) => (
  token ? `${token.slice(0, 12)}...${token.slice(-6)}` : 'none'
);

const getLocalStorage = () => {
  if (!canUseBrowserStorage) return null;

  try {
    return window.localStorage;
  } catch (error) {
    console.warn('⚠️ [API] localStorage is unavailable:', error.message);
    return null;
  }
};

export const getStoredToken = () => getLocalStorage()?.getItem(AUTH_TOKEN_STORAGE_KEY) || null;

const API = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true
});

const syncDefaultAuthHeader = (token) => {
  if (token) {
    API.defaults.headers.common.Authorization = `Bearer ${token}`;
    return;
  }

  delete API.defaults.headers.common.Authorization;
};

export const buildAuthHeaders = (token = getStoredToken()) => (
  token ? { Authorization: `Bearer ${token}` } : {}
);

export const storeAuthToken = (token) => {
  if (!token) {
    console.warn('⚠️ [API] Login succeeded but no JWT token was returned');
    return null;
  }

  getLocalStorage()?.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  syncDefaultAuthHeader(token);

  console.log('💾 [API] Stored JWT token in localStorage:', formatTokenPreview(token));
  return token;
};

export const clearStoredAuth = (reason = 'Session cleared') => {
  getLocalStorage()?.removeItem(AUTH_TOKEN_STORAGE_KEY);
  syncDefaultAuthHeader(null);

  console.warn('🧹 [API] Cleared stored auth:', reason);

  if (canUseBrowserStorage) {
    window.dispatchEvent(new Event('auth:expired'));
  }
};

const shouldClearAuthForError = (error) => {
  if (error.response?.status !== 401) return false;

  const requestUrl = error.config?.url || '';
  return !['/auth/login', '/auth/register'].some((path) => requestUrl.includes(path));
};

syncDefaultAuthHeader(getStoredToken());

API.interceptors.request.use((config) => {
  const token = getStoredToken();
  config.headers = config.headers ?? {};

  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  console.log('➡️ [API] Request:', {
    method: config.method?.toUpperCase() || 'GET',
    url: `${config.baseURL || API_BASE_URL}${config.url}`,
    hasToken: Boolean(token),
    authorizationHeader: config.headers.Authorization ? 'Bearer token attached' : 'No Authorization header',
    tokenPreview: formatTokenPreview(token)
  });

  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (shouldClearAuthForError(error)) {
      clearStoredAuth(`401 from ${error.config?.url || 'unknown endpoint'}`);
    }

    console.error('❌ [API] Response error:', {
      method: error.config?.method?.toUpperCase(),
      url: error.config?.url,
      status: error.response?.status,
      message: error.response?.data?.message || error.message,
      authorizationHeader: error.config?.headers?.Authorization ? 'Bearer token sent' : 'No Authorization header'
    });

    return Promise.reject(error);
  }
);

export default API;
