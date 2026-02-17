import axios, { AxiosError, AxiosRequestConfig } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const axiosInstance = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Custom error class for better error handling
export class ApiError extends Error {
  statusCode: number;
  errors?: any;

  constructor(message: string, statusCode: number, errors?: any) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

// Helper function to extract error message from axios error
const extractErrorMessage = (error: any): { message: string; errors?: any } => {
  if (error.response) {
    const data = error.response.data;

    // Handle Zod validation errors
    if (Array.isArray(data.error)) {
      const validationErrors = data.error.map((err: any) =>
        `${err.path.join('.')}: ${err.message}`
      ).join(', ');
      return {
        message: `Validation failed: ${validationErrors}`,
        errors: data.error
      };
    }

    // Handle string error messages
    if (typeof data.error === 'string') {
      return { message: data.error };
    }

    // Handle object error messages
    if (data.message) {
      return { message: data.message };
    }

    return { message: 'An error occurred' };
  }

  if (error.request) {
    return { message: 'Network error. Please check your connection.' };
  }

  return { message: error.message || 'An unexpected error occurred' };
};

// Generic request handler with error handling
async function request<T>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  url: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<T> {
  try {
    const response = await axiosInstance.request<T>({
      method,
      url,
      data,
      ...config,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const { message, errors } = extractErrorMessage(error);
      const statusCode = error.response?.status || 500;

      // Log error for debugging (in development)
      if (process.env.NODE_ENV === 'development') {
        console.error(`[API Error] ${method} ${url}:`, {
          statusCode,
          message,
          errors,
        });
      }

      throw new ApiError(message, statusCode, errors);
    }

    // Handle non-axios errors
    throw new ApiError(
      error instanceof Error ? error.message : 'An unexpected error occurred',
      500
    );
  }
}

// Typed API methods
export const api = {
  // GET request
  get: <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    return request<T>('GET', url, undefined, config);
  },

  // POST request
  post: <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    return request<T>('POST', url, data, config);
  },

  // PUT request
  put: <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    return request<T>('PUT', url, data, config);
  },

  // DELETE request
  delete: <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    return request<T>('DELETE', url, undefined, config);
  },
};

// Type definitions for API responses
export interface AuthResponse {
  user: {
    id: string;
    email: string;
    name: string;
    dormRoom?: string;
  };
  token: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  dormRoom?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Tag {
  id: string;
  name: string;
}

export interface Item {
  id: string;
  title: string;
  description: string;
  category: string;
  condition: string;
  userId: string;
  user?: {
    id: string;
    name: string;
    dormRoom?: string;
  };
  tags?: Tag[];
  createdAt: string;
  updatedAt: string;
}

export interface SignupData {
  email: string;
  password: string;
  name: string;
  dormRoom?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface UpdateProfileData {
  name?: string;
  dormRoom?: string;
  password?: string;
}

export interface CreateItemData {
  title: string;
  description?: string;
  category: string;
  condition: string;
  tags?: string[];
}

export interface UpdateItemData {
  title?: string;
  description?: string;
  category?: string;
  condition?: string;
  tags?: string[];
}

// Convenience methods for common API calls
export const authApi = {
  signup: (data: SignupData) =>
    api.post<AuthResponse>('/auth/signup', data),

  login: (data: LoginData) =>
    api.post<AuthResponse>('/auth/login', data),
};

export const userApi = {
  getProfile: () =>
    api.get<User>('/user/profile'),

  updateProfile: (data: UpdateProfileData) =>
    api.put<User>('/user/profile', data),
};

export const itemsApi = {
  getAll: (category?: string, search?: string) =>
    api.get<Item[]>('/items/all', { params: { category, search: search || undefined } }),

  getMy: () =>
    api.get<Item[]>('/items/my'),

  getById: (id: string) =>
    api.get<Item>(`/items/${id}`),

  create: (data: CreateItemData) =>
    api.post<Item>('/items', data),

  update: (id: string, data: UpdateItemData) =>
    api.put<Item>(`/items/${id}`, data),

  delete: (id: string) =>
    api.delete<void>(`/items/${id}`),
};

export const tagsApi = {
  search: (query?: string) =>
    api.get<Tag[]>('/tags/search', { params: { q: query || undefined } }),
};

export default api;
