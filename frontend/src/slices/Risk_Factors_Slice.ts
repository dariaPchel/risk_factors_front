import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { MOCK_RISK_FACTORS } from '../modules/Risk_Factors_mock';
import type { RiskFactor } from '../modules/Risk_Factors_mock';
import {
  getRiskFactorsApi,
  addRiskFactorApi,
  deleteRiskFactorApi,
  likeRiskFactorApi,
  publishRiskFactorApi,
  getFeedApi,
  nextFeedApi,
} from '../api/riskFactorsApi';

export const PAGE_SIZE = 12;

interface RiskFactorsState {
  items: RiskFactor[];
  loading: boolean;
  maxAge: number;
  likedIds: number[];
  page: number;
  total: number;
  totalPages: number;
  queryMs: number | null;
  feed: RiskFactor[];
  feedId: number | null;
}

const loadLikedIds = (): number[] => {
  try {
    const parsed = JSON.parse(localStorage.getItem('likedIds') || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveLikedIds = (ids: number[]) => {
  localStorage.setItem('likedIds', JSON.stringify(ids));
};

const mockFeed = (): RiskFactor[] => MOCK_RISK_FACTORS.map((f, i) => ({ ...f, seq: i + 1 }));

const initialState: RiskFactorsState = {
  items: MOCK_RISK_FACTORS,
  loading: false,
  maxAge: 100,
  likedIds: loadLikedIds(),
  page: 1,
  total: MOCK_RISK_FACTORS.length,
  totalPages: 1,
  queryMs: null,
  feed: mockFeed(),
  feedId: null,
};

export const fetchRiskFactorsThunk = createAsyncThunk(
  'riskFactors/fetch',
  async ({ maxAge, page = 1 }: { maxAge?: number; page?: number } = {}) => {
    try {
      const res = await getRiskFactorsApi(maxAge, page, PAGE_SIZE);
      const d = res.data;
      return {
        items: Array.isArray(d?.data) ? d.data : [],
        total: d?.total ?? 0,
        page,
        queryMs: d?.query_ms ?? null,
      };
    } catch {
      console.log('🔄 Бэкенд недоступен, используем мок');
      const all = maxAge !== undefined ? MOCK_RISK_FACTORS.filter((f) => f.age <= maxAge) : MOCK_RISK_FACTORS;
      return {
        items: all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
        total: all.length,
        page,
        queryMs: null as number | null,
      };
    }
  }
);

export const fetchFeedThunk = createAsyncThunk('riskFactors/fetchFeed', async () => {
  try {
    const res = await getFeedApi();
    return Array.isArray(res.data?.data) ? res.data.data : mockFeed();
  } catch {
    return mockFeed();
  }
});

export const nextFeedThunk = createAsyncThunk('riskFactors/nextFeed', async () => {
  try {
    const res = await nextFeedApi();
    return Array.isArray(res.data?.data) ? res.data.data : mockFeed();
  } catch {
    return mockFeed();
  }
});

export const addRiskFactorThunk = createAsyncThunk(
  'riskFactors/add',
  async (formData: FormData) => {
    try {
      const res = await addRiskFactorApi(formData);
      return res.data?.data;
    } catch {
      const item: RiskFactor = {
        id: Date.now(),
        name: (formData.get('name') as string) || '',
        description: (formData.get('description') as string) || '',
        age: Number(formData.get('age')) || 0,
        bmi: Number(formData.get('bmi')) || 0,
        image_url: '',
        video_url: '',
        likes_count: 0,
        status: 'published',
        created_at: new Date().toISOString(),
        published_at: new Date().toISOString(),
        user_id: 1,
      };
      return item;
    }
  }
);

export const publishRiskFactorThunk = createAsyncThunk(
  'riskFactors/publish',
  async ({ id, formData }: { id: number; formData: FormData }) => {
    try {
      await publishRiskFactorApi(id, formData);
      return id;
    } catch {
      return id;
    }
  }
);

export const deleteRiskFactorThunk = createAsyncThunk(
  'riskFactors/delete',
  async (id: number) => {
    try {
      await deleteRiskFactorApi(id);
    } catch {}
    return id;
  }
);

export const toggleLikeThunk = createAsyncThunk(
  'riskFactors/toggleLike',
  async ({ id, action }: { id: number; action: 0 | 1 }) => {
    try {
      await likeRiskFactorApi(id, action);
    } catch {}
    return { id, action };
  }
);

const riskFactorsSlice = createSlice({
  name: 'riskFactors',
  initialState,
  reducers: {
    setMaxAge: (state, action: PayloadAction<number>) => {
      state.maxAge = action.payload;
    },
    setFeedId: (state, action: PayloadAction<number>) => {
      state.feedId = action.payload;
    },
    resetRiskFactors: (state) => {
      state.items = MOCK_RISK_FACTORS;
      state.feed = mockFeed();
      state.loading = false;
      state.maxAge = 100;
      state.page = 1;
      state.total = MOCK_RISK_FACTORS.length;
      state.totalPages = 1;
      state.queryMs = null;
      state.likedIds = [];
      state.feedId = null;
      localStorage.removeItem('likedIds');
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRiskFactorsThunk.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchRiskFactorsThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.page = action.payload.page;
        state.total = action.payload.total;
        state.totalPages = Math.max(1, Math.ceil(action.payload.total / PAGE_SIZE));
        state.queryMs = action.payload.queryMs;
      })
      .addCase(fetchRiskFactorsThunk.rejected, (state) => {
        state.loading = false;
      })
      .addCase(fetchFeedThunk.fulfilled, (state, action) => {
        state.feed = action.payload;
        state.feedId = null;
      })
      .addCase(nextFeedThunk.fulfilled, (state, action) => {
        state.feed = action.payload;
        state.feedId = null;
      })
      .addCase(addRiskFactorThunk.pending, (state) => {
        state.loading = true;
      })
      .addCase(addRiskFactorThunk.fulfilled, (state) => {
        state.loading = false; // список перезагрузится при открытии плитки
      })
      .addCase(addRiskFactorThunk.rejected, (state) => {
        state.loading = false;
      })
      .addCase(publishRiskFactorThunk.fulfilled, (state, action) => {
        const item = state.items.find((i) => i.id === action.payload);
        if (item) item.status = 'published';
      })
      .addCase(deleteRiskFactorThunk.fulfilled, (state, action) => {
        state.items = state.items.filter((i) => i.id !== action.payload);
        state.feed = state.feed.filter((i) => i.id !== action.payload);
        state.total = Math.max(0, state.total - 1);
        state.likedIds = state.likedIds.filter((id) => id !== action.payload);
        saveLikedIds(state.likedIds);
      })
      .addCase(toggleLikeThunk.fulfilled, (state, action) => {
        const { id, action: likeAction } = action.payload;
        const targets = [...state.items, ...state.feed].filter((i) => i.id === id);
        if (likeAction === 1 && !state.likedIds.includes(id)) {
          state.likedIds.push(id);
          targets.forEach((t) => { t.likes_count += 1; });
        } else if (likeAction === 0 && state.likedIds.includes(id)) {
          state.likedIds = state.likedIds.filter((x) => x !== id);
          targets.forEach((t) => { if (t.likes_count > 0) t.likes_count -= 1; });
        }
        saveLikedIds(state.likedIds);
      });
  },
});

export const { setMaxAge, setFeedId, resetRiskFactors } = riskFactorsSlice.actions;
export default riskFactorsSlice.reducer;