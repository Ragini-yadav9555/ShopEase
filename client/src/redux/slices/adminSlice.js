import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";
import toast from "react-hot-toast";

/* ===================== Async Thunks ===================== */

export const fetchDashboard = createAsyncThunk(
  "admin/dashboard",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/admin/dashboard");
      return data.dashboard;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to load dashboard");
    }
  }
);

export const fetchAdminUsers = createAsyncThunk(
  "admin/users",
  async (params = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/admin/users", { params });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to load users");
    }
  }
);

export const updateUserRole = createAsyncThunk(
  "admin/updateUserRole",
  async ({ id, role }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/admin/users/${id}`, { role });
      return data.user;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to update user");
    }
  }
);

export const deleteUser = createAsyncThunk(
  "admin/deleteUser",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/admin/users/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to delete user");
    }
  }
);

/* ===================== Slice ===================== */

const adminSlice = createSlice({
  name: "admin",
  initialState: {
    dashboard: null,
    users: [],
    loading: false,
    error: null,
    totalUsers: 0,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (state) => { state.loading = true; })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.dashboard = action.payload;
      })
      .addCase(fetchDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    builder
      .addCase(fetchAdminUsers.fulfilled, (state, action) => {
        state.users = action.payload.users;
        state.totalUsers = action.payload.total;
      });

    builder
      .addCase(updateUserRole.fulfilled, (state, action) => {
        const idx = state.users.findIndex((u) => u._id === action.payload._id);
        if (idx !== -1) state.users[idx] = action.payload;
        toast.success("User role updated!");
      })
      .addCase(updateUserRole.rejected, (_, action) => { toast.error(action.payload); });

    builder
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.users = state.users.filter((u) => u._id !== action.payload);
        toast.success("User deleted!");
      })
      .addCase(deleteUser.rejected, (_, action) => { toast.error(action.payload); });
  },
});

export default adminSlice.reducer;
