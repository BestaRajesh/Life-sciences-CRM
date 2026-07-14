import axios from 'axios';
import { store } from '../store';
import { logout } from '../store/authSlice';
import { showNotification } from '../store/notificationSlice';

const API = axios.create({
  baseURL: 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Inject JWT Token
API.interceptors.request.use(
  (config) => {
    const token = store.getState().auth.token;
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle Global Errors (like 401 Unauthorized)
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const status = error.response.status;
      const detail = error.response.data?.detail || 'An error occurred';

      if (status === 401) {
        // Logout if token expired or invalid
        store.dispatch(logout());
        store.dispatch(
          showNotification({
            message: 'Session expired. Please log in again.',
            severity: 'error',
          })
        );
      } else if (status === 403) {
        store.dispatch(
          showNotification({
            message: `Permission Denied: ${detail}`,
            severity: 'error',
          })
        );
      } else {
        store.dispatch(
          showNotification({
            message: detail,
            severity: 'error',
          })
        );
      }
    } else {
      store.dispatch(
        showNotification({
          message: 'Unable to connect to the backend server.',
          severity: 'error',
        })
      );
    }
    return Promise.reject(error);
  }
);

export default API;
