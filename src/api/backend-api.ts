import AsyncStorage from '@react-native-async-storage/async-storage';

// API Configuration
// Use localhost proxy which tunnels to external backend
const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3001/api'  // Development: use local proxy
  : 'http://145.223.96.213/api'; // Production: use external IP
  
const TOKEN_KEY = '@supplement_auth_token';

// Flag to track if API is available
let apiAvailable = true;
let apiCheckInProgress = false;

// Check API availability
export const checkApiAvailability = async (): Promise<boolean> => {
  if (apiCheckInProgress) return apiAvailable;
  
  apiCheckInProgress = true;
  try {
    console.log('[API] Checking availability...');
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
    
    const url = __DEV__ ? 'http://localhost:3001/health' : 'http://145.223.96.213/health';
    const response = await fetch(url, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    
    apiAvailable = response.ok;
    console.log('[API] Availability check:', apiAvailable ? 'ONLINE' : 'OFFLINE');
    return apiAvailable;
  } catch (error) {
    console.log('[API] Not available, will use mock data');
    apiAvailable = false;
    return false;
  } finally {
    apiCheckInProgress = false;
  }
};

// Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  tier: 'guest' | 'free' | 'premium';
  rating?: number;
}

export interface Post {
  id: string;
  userId: string;
  content: string;
  type: 'supplement' | 'text' | 'stack';
  supplementName?: string;
  brand?: string;
  rating?: number;
  category?: string;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  updatedAt: string;
  author?: {
    id: string;
    name: string;
    rating: number;
  };
  Comments?: Comment[];
  Likes?: Like[];
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  content: string;
  imageUri?: string;
  createdAt: string;
  author?: {
    id: string;
    name: string;
  };
}

export interface Like {
  id: string;
  postId: string;
  userId: string;
  createdAt: string;
}

// Token Management
export const saveToken = async (token: string): Promise<void> => {
  await AsyncStorage.setItem(TOKEN_KEY, token);
};

export const getToken = async (): Promise<string | null> => {
  return await AsyncStorage.getItem(TOKEN_KEY);
};

export const removeToken = async (): Promise<void> => {
  await AsyncStorage.removeItem(TOKEN_KEY);
};

// API Helper
const apiRequest = async <T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> => {
  try {
    const token = await getToken();
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const fullUrl = `${API_BASE_URL}${endpoint}`;
    console.log(`[API] ${options.method || 'GET'} ${fullUrl}`);

    const response = await fetch(fullUrl, {
      ...options,
      headers,
    });

    console.log(`[API] Response status: ${response.status}`);

    const data = await response.json();

    if (!response.ok) {
      console.log(`[API] Error response:`, data);
      return {
        success: false,
        error: data.error || 'Something went wrong',
      };
    }

    return data;
  } catch (error: any) {
    console.error('[API] Request failed:', error);
    console.error('[API] Error message:', error.message);
    console.error('[API] Error stack:', error.stack);
    return {
      success: false,
      error: error.message || 'Network error',
    };
  }
};

// ============================================
// AUTH API
// ============================================

export const authApi = {
  register: async (name: string, email: string, password: string) => {
    const response = await apiRequest<{ user: User; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });

    if (response.success && response.data?.token) {
      await saveToken(response.data.token);
    }

    return response;
  },

  login: async (email: string, password: string) => {
    const response = await apiRequest<{ user: User; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (response.success && response.data?.token) {
      await saveToken(response.data.token);
    }

    return response;
  },

  logout: async () => {
    await removeToken();
  },
};

// ============================================
// POSTS API
// ============================================

export const postsApi = {
  // Get all posts (feed)
  getFeed: async (limit = 20, offset = 0) => {
    return await apiRequest<Post[]>(`/posts?limit=${limit}&offset=${offset}`);
  },

  // Create new post
  createPost: async (postData: {
    content: string;
    type: 'supplement' | 'text';
    supplementName?: string;
    brand?: string;
    rating?: number;
    category?: string;
  }) => {
    return await apiRequest<Post>('/posts', {
      method: 'POST',
      body: JSON.stringify(postData),
    });
  },

  // Update post
  updatePost: async (postId: string, updates: {
    content?: string;
    supplementName?: string;
    brand?: string;
    rating?: number;
    category?: string;
  }) => {
    return await apiRequest<Post>(`/posts/${postId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  // Delete post
  deletePost: async (postId: string) => {
    return await apiRequest(`/posts/${postId}`, {
      method: 'DELETE',
    });
  },

  // Like post
  likePost: async (postId: string) => {
    return await apiRequest(`/posts/${postId}/like`, {
      method: 'POST',
    });
  },

  // Unlike post
  unlikePost: async (postId: string) => {
    return await apiRequest(`/posts/${postId}/like`, {
      method: 'DELETE',
    });
  },

  // Add comment
  addComment: async (postId: string, content: string, imageUri?: string) => {
    return await apiRequest<Comment>(`/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content, imageUri }),
    });
  },
};

// ============================================
// HEALTH CHECK
// ============================================

export const healthCheck = async () => {
  try {
    const url = __DEV__ ? 'http://localhost:3001/health' : 'http://145.223.96.213/health';
    const response = await fetch(url);
    return await response.json();
  } catch (error) {
    console.error('Health check failed:', error);
    return { status: 'error' };
  }
};

export default {
  auth: authApi,
  posts: postsApi,
  healthCheck,
};
