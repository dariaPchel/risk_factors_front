import { configureStore } from '@reduxjs/toolkit';
import riskFactorsReducer from './riskFactorsSlice';

export const store = configureStore({
  reducer: {
    riskFactors: riskFactorsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
