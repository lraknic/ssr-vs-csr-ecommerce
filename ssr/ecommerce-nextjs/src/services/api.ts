import { cookies } from 'next/headers';
import { API_BASE_URL as API_BASE_URL_CONSTANT } from '@/utils/constants';

const API_BASE_URL = process.env.API_BASE_URL || API_BASE_URL_CONSTANT;

interface RequestConfig extends RequestInit {
  requireAuth?: boolean;
  noCache?: boolean;
}

class ApiError extends Error {
  public response: {
    status: number;
    data?: any;
  };

  constructor(status: number, message: string, data?: any) {
    super(message);
    this.name = 'ApiError';
    this.response = {
      status,
      data
    };
  }
}

async function makeRequest<T>(url: string, config: RequestConfig = {}): Promise<T> {
  const { requireAuth = false, noCache = false, ...requestConfig } = config;
  
  let headers: HeadersInit = {
    ...requestConfig.headers,
  };

  if (!(requestConfig.body instanceof FormData)) {
    headers = {
      'Content-Type': 'application/json',
      ...headers,
    };
  }

  if (requireAuth) {
    const cookieStore = await cookies();
    const token = cookieStore.get('authToken');
    
    if (token) {
      headers = {
        ...headers,
        Authorization: `Bearer ${token.value}`,
      };
    }
  }

  const fetchOptions: RequestInit = {
    ...requestConfig,
    headers,
    cache: noCache || requireAuth ? 'no-store' : undefined,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${url}`, fetchOptions);

    if (response.status === 204) {
      return undefined as T;
    }

    if (response.status === 401) {
      return undefined as T;
    }

    if (!response.ok) {
      let errorData;
      let errorMessage = `HTTP error! status: ${response.status}`;
      
      try {
        const text = await response.text();
        if (text) {
          errorData = JSON.parse(text);
          if (errorData.message) {
            errorMessage = errorData.message;
          }
        }
      } catch {
      }
      
      throw new ApiError(response.status, errorMessage, errorData);
    }

    return response.json();
  } catch (error) {
    console.error(`API request failed for ${url}:`, error);
    
    if (error instanceof ApiError) {
      throw error;
    }
    
    throw new Error(`Network error: ${error}`);
  }
}

export const api = {
  get: <T>(url: string, config?: RequestConfig) => makeRequest<T>(url, { ...config, method: 'GET' }),
  post: <T>(url: string, data?: any, config?: RequestConfig) => {
    const body = data instanceof FormData ? data : JSON.stringify(data);
    return makeRequest<T>(url, { ...config, method: 'POST', body });
  },
  put: <T>(url: string, data?: any, config?: RequestConfig) => {
    const body = data instanceof FormData ? data : JSON.stringify(data);
    return makeRequest<T>(url, { ...config, method: 'PUT', body });
  },
  delete: <T>(url: string, config?: RequestConfig) => 
    makeRequest<T>(url, { ...config, method: 'DELETE' }),
};