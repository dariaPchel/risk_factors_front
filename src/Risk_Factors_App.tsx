import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Layout } from './components/Risk_Factors_Layout';
import { FeedPage } from './pages/Risk_Factors_FeedPage';
import { GridPage } from './pages/Risk_Factors_GridPage';
import { AddPage } from './pages/Risk_Factors_AddPage';
import { LoginPage } from './pages/Risk_Factors_LoginPage';
import { fetchFeedThunk } from './slices/Risk_Factors_Slice';
import type { AppDispatch } from './store/Risk_Factors_store';

function App() {
  const dispatch = useDispatch<AppDispatch>();

  // Лента из Redis формируется при загрузке приложения
  useEffect(() => {
    dispatch(fetchFeedThunk());
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/risk_factors_feed" replace />} />
          <Route path="/risk_factors_feed" element={<FeedPage />} />
          <Route path="/risk_factors_feed/:id" element={<FeedPage />} />
          <Route path="/risk_factors_grid" element={<GridPage />} />
          <Route path="/risk_factors_add" element={<AddPage />} />
          <Route path="/login" element={<LoginPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;