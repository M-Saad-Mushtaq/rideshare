import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiRequest } from '../../utils/api';

const loadCurrentUser = () => {
  const savedUser = localStorage.getItem('currentUser');
  return savedUser ? JSON.parse(savedUser) : null;
};

const normalizeUser = (user) => ({
  id: user.id || user._id,
  name: user.name,
  email: user.email,
  contact: user.contact || ''
});

export const fetchUserProfile = createAsyncThunk('auth/fetchUserProfile', async (userId, { rejectWithValue }) => {
  try {
    const user = await apiRequest(`/users/${userId}`);
    return normalizeUser(user);
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const registerUser = createAsyncThunk('auth/register', async (userData, { rejectWithValue }) => {
  try {
    await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });

    const loginResponse = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: userData.email, password: userData.password })
    });

    const user = normalizeUser(loginResponse.user);
    localStorage.setItem('token', loginResponse.token);
    localStorage.setItem('currentUser', JSON.stringify(user));

    return user;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const loginUser = createAsyncThunk('auth/login', async ({ email, password }, { rejectWithValue }) => {
  try {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    const user = normalizeUser(response.user);
    localStorage.setItem('token', response.token);
    localStorage.setItem('currentUser', JSON.stringify(user));

    return user;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const logoutUser = createAsyncThunk('auth/logout', async (_, { rejectWithValue }) => {
  try {
    await apiRequest('/auth/logout', { method: 'POST' });
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    return null;
  } catch (error) {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    return rejectWithValue(error.message);
  }
});

export const changePassword = createAsyncThunk(
  'auth/changePassword',
  async ({ currentPassword, newPassword }, { rejectWithValue }) => {
    try {
      await apiRequest('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword })
      });

      localStorage.removeItem('token');
      localStorage.removeItem('currentUser');
      return { success: true };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateUserProfile = createAsyncThunk('auth/updateProfile', async (profileData, { rejectWithValue }) => {
  try {
    const response = await apiRequest('/users/me', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    });

    const user = normalizeUser(response);
    localStorage.setItem('currentUser', JSON.stringify(user));

    return user;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

const initialState = {
  user: loadCurrentUser(),
  users: loadCurrentUser() ? [loadCurrentUser()] : [],
  isAuthenticated: !!localStorage.getItem('token') && !!loadCurrentUser(),
  error: null,
  isLoading: false,
  success: false
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.users = [action.payload];
        state.isAuthenticated = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.users = [];
      })
      
      .addCase(changePassword.pending, (state) => {
        state.error = null;
      })
      .addCase(changePassword.fulfilled, (state) => {
        state.isAuthenticated = false;
        state.user = null;
        state.users = [];
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.error = action.payload;
      })
      
      .addCase(updateUserProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        const index = state.users.findIndex(u => u.id === action.payload.id);
        if (index !== -1) {
          state.users[index] = action.payload;
        } else {
          state.users.push(action.payload);
        }
        state.success = true;
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  }
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;