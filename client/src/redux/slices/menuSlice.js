import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/menu/';

export const fetchMenu = createAsyncThunk('menu/fetchMenu', async (_, thunkAPI) => {
  try {
    const response = await axios.get(API_URL);
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response.data);
  }
});

export const fetchPopular = createAsyncThunk('menu/fetchPopular', async (_, thunkAPI) => {
  try {
    const response = await axios.get(API_URL + 'popular');
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response.data);
  }
});

const initialState = {
  items: [],
  popularItems: [],
  isError: false,
  isSuccess: false,
  isLoading: false,
  message: '',
};

export const menuSlice = createSlice({
  name: 'menu',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMenu.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchMenu.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.items = action.payload;
      })
      .addCase(fetchMenu.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(fetchPopular.fulfilled, (state, action) => {
        state.popularItems = action.payload;
      });
  },
});

export default menuSlice.reducer;
