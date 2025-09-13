import api from '../utils/axios';

interface RegisterData {
  name: string;
  email: string;
  password: string;
  role?: 'patient' | 'admin';
}

interface LoginData {
  email: string;
  password: string;
}

interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: {
      id: string;
      name: string;
      email: string;
      role: 'patient' | 'admin';
      createdAt?: string;
    };
    token: string;
  };
}

interface UserResponse {
  success: boolean;
  data: {
    user: {
      id: string;
      name: string;
      email: string;
      role: 'patient' | 'admin';
      createdAt?: string;
    };
  };
}

// Register a new user
export const register = async (name: string, email: string, password: string, role: 'patient' | 'admin' = 'patient'): Promise<AuthResponse> => {
  const response = await api.post('/auth/register', {
    name,
    email,
    password,
    role
  });
  return response.data;
};

// Login user
export const login = async (email: string, password: string): Promise<AuthResponse> => {
  const response = await api.post('/auth/login', {
    email,
    password
  });
  return response.data;
};

// Get current user profile
export const getMe = async (): Promise<UserResponse> => {
  const response = await api.get('/auth/me');
  return response.data;
};

// Logout user
export const logout = async (): Promise<{ success: boolean; message: string }> => {
  const response = await api.post('/auth/logout');
  return response.data;
};
