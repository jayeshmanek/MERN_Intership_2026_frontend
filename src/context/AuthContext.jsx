import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api, {
  buildAuthHeaders,
  clearStoredAuth,
  getStoredToken,
  storeAuthToken
} from '../services/api';
import { initSocket, disconnectSocket } from '../services/socket';

const AuthContext = createContext(null);

const formatTokenPreview = (token) => (
  token ? `${token.slice(0, 12)}...${token.slice(-6)}` : 'none'
);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAuthenticatedUser = async (token = getStoredToken()) => {
    const headers = buildAuthHeaders(token);

    console.log('👤 [AuthContext] Sending /auth/me request:', {
      endpoint: '/auth/me',
      hasToken: Boolean(token),
      tokenPreview: formatTokenPreview(token),
      authorizationHeader: headers.Authorization ? 'Bearer token attached' : 'No Authorization header'
    });

    const { data } = await api.get('/auth/me', { headers });

    console.log('✅ [AuthContext] /auth/me returned user:', {
      userId: data.user._id,
      role: data.user.role
    });

    return data.user;
  };

  const loadMe = async (tokenOverride = getStoredToken()) => {
    const token = tokenOverride || getStoredToken();

    if (!token) {
      console.warn('⚠️ [AuthContext] No stored token found, skipping /auth/me request');
      setUser(null);
      setLoading(false);
      return null;
    }

    setLoading(true);

    try {
      console.log('🔎 [AuthContext] Restoring session with token:', formatTokenPreview(token));
      const authenticatedUser = await fetchAuthenticatedUser(token);
      setUser(authenticatedUser);
      return authenticatedUser;
    } catch (error) {
      console.error('❌ [AuthContext] Failed to load user:', {
        status: error.response?.status,
        message: error.response?.data?.message || error.message,
        authorizationHeader: error.config?.headers?.Authorization ? 'Bearer token sent' : 'No Authorization header'
      });

      if (error.response?.status === 401) {
        disconnectSocket();
      }

      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = getStoredToken();

    if (!token) {
      console.log('🔓 [AuthContext] App started without a stored JWT token');
      setLoading(false);
      return;
    }

    loadMe(token);
  }, []);

  useEffect(() => {
    const handleAuthExpired = () => {
      console.warn('⚠️ [AuthContext] auth:expired event received');
      setUser(null);
      disconnectSocket();
    };

    window.addEventListener('auth:expired', handleAuthExpired);
    return () => window.removeEventListener('auth:expired', handleAuthExpired);
  }, []);

  const login = async (payload) => {
    console.log('🔐 [AuthContext] Logging in:', { email: payload.email });
    try {
      const { data } = await api.post('/auth/login', payload);
      const token = storeAuthToken(data.token);

      console.log('✅ [AuthContext] Login response received:', {
        userId: data.user?._id,
        role: data.user?.role,
        hasToken: Boolean(token),
        tokenPreview: formatTokenPreview(token)
      });

      let authenticatedUser;

      try {
        authenticatedUser = await fetchAuthenticatedUser(token);
      } catch (authError) {
        if (authError.response?.status !== 401) {
          clearStoredAuth('Login succeeded but /auth/me could not be authenticated');
        }
        disconnectSocket();
        throw authError;
      }

      setUser(authenticatedUser);

      if (token) {
        console.log('🔌 [AuthContext] Initializing socket connection with JWT token');
        initSocket(token);
      }

      return authenticatedUser;
    } catch (error) {
      console.error('❌ [AuthContext] Login failed:', {
        status: error.response?.status,
        message: error.response?.data?.message || error.message
      });
      throw error;
    }
  };

  const register = async (payload) => {
    console.log('📝 [AuthContext] Registering:', { email: payload.email, role: payload.role });
    try {
      const { data } = await api.post('/auth/register', payload);
      console.log('✅ [AuthContext] Registration successful');
      return data;
    } catch (error) {
      console.error('❌ [AuthContext] Registration failed:', error.response?.data?.message || error.message);
      throw error;
    }
  };

  const logout = async () => {
    console.log('👋 [AuthContext] Logging out');
    try {
      await api.post('/auth/logout', null, { headers: buildAuthHeaders() });
    } catch (error) {
      console.error('⚠️ [AuthContext] Logout API error (non-critical):', error.message);
    } finally {
      clearStoredAuth('User logged out');
      setUser(null);
      disconnectSocket();
      console.log('✅ [AuthContext] Logged out');
    }
  };

  const value = useMemo(() => ({ user, loading, login, register, logout, refresh: loadMe }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
