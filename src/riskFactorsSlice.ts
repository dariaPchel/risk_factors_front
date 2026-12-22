import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getRiskFactors, getRiskFactorById } from './api';
import type { RiskFactor } from './api';

interface RiskFactorsState {
  items: RiskFactor[];
  currentFactor: RiskFactor | null;
  loading: boolean;
  error: string | null;
  maxAge: number;
  page: number;
  totalPages: number;
  total: number;
  embeddingsCache: Record<number, number[]>;
  embeddingsComputed: boolean;
}

const initialState: RiskFactorsState = {
  items: [],
  currentFactor: null,
  loading: false,
  error: null,
  maxAge: 100,
  page: 1,
  totalPages: 1,
  total: 0,
  embeddingsCache: {},
  embeddingsComputed: false,
};

export const fetchRiskFactors = createAsyncThunk(
  'riskFactors/fetch',
  async ({ maxAge, page }: { maxAge?: number; page?: number }) => {
    const res = await getRiskFactors(maxAge, page, 12);
    return res;
  }
);

export const fetchRiskFactorById = createAsyncThunk(
  'riskFactors/fetchById',
  async (id: number) => {
    const res = await getRiskFactorById(id);
    return res.data;
  }
);

const riskFactorsSlice = createSlice({
  name: 'riskFactors',
  initialState,
  reducers: {
    setMaxAge: (state, action) => {
      state.maxAge = action.payload;
    },
    setEmbeddings: (state, action) => {
      state.embeddingsCache = { ...state.embeddingsCache, ...action.payload };
      state.embeddingsComputed = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRiskFactors.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRiskFactors.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? String(action.error);
      })
      .addCase(fetchRiskFactorById.rejected, (state, action) => {
        state.error = action.error.message ?? String(action.error);
      })
      .addCase(fetchRiskFactorById.pending, (state) => {
        state.error = null;
      })
      .addCase(fetchRiskFactors.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.data;
        state.total = action.payload.total;
        state.totalPages = Math.ceil(action.payload.total / 12);
        state.page = action.meta.arg.page ?? 1;
      })
      .addCase(fetchRiskFactorById.fulfilled, (state, action) => {
        state.currentFactor = action.payload;
      });
  },
});

export const { setMaxAge, setEmbeddings } = riskFactorsSlice.actions;
export default riskFactorsSlice.reducer;