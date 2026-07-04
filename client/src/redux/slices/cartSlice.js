import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";
import toast from "react-hot-toast";

/* ===================== Async Thunks ===================== */

export const fetchCart = createAsyncThunk(
  "cart/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/cart");
      return data.cart;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to load cart");
    }
  }
);

export const addToCart = createAsyncThunk(
  "cart/add",
  async ({ productId, quantity = 1 }, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/cart", { productId, quantity });
      return data.cart;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to add to cart");
    }
  }
);

export const updateCartItem = createAsyncThunk(
  "cart/update",
  async ({ itemId, quantity }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/cart/${itemId}`, { quantity });
      return data.cart;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to update cart");
    }
  }
);

export const removeFromCart = createAsyncThunk(
  "cart/remove",
  async (itemId, { rejectWithValue }) => {
    try {
      const { data } = await api.delete(`/cart/${itemId}`);
      return data.cart;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to remove item");
    }
  }
);

export const clearCart = createAsyncThunk("cart/clear", async () => {
  await api.delete("/cart");
  return { items: [], totalPrice: 0 };
});

/* ===================== Slice ===================== */

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    cart: { items: [], totalPrice: 0 },
    loading: false,
    error: null,
  },
  reducers: {
    resetCart: (state) => {
      state.cart = { items: [], totalPrice: 0 };
    },
  },
  extraReducers: (builder) => {
    const setCart = (state, action) => {
      state.loading = false;
      state.cart = action.payload;
    };

    builder
      .addCase(fetchCart.pending, (state) => { state.loading = true; })
      .addCase(fetchCart.fulfilled, setCart)
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    builder
      .addCase(addToCart.fulfilled, (state, action) => {
        setCart(state, action);
        toast.success("Added to cart!");
      })
      .addCase(addToCart.rejected, (_, action) => { toast.error(action.payload); });

    builder
      .addCase(updateCartItem.fulfilled, setCart)
      .addCase(updateCartItem.rejected, (_, action) => { toast.error(action.payload); });

    builder
      .addCase(removeFromCart.fulfilled, (state, action) => {
        setCart(state, action);
        toast.success("Item removed");
      })
      .addCase(removeFromCart.rejected, (_, action) => { toast.error(action.payload); });

    builder.addCase(clearCart.fulfilled, setCart);
  },
});

export const { resetCart } = cartSlice.actions;
export default cartSlice.reducer;
