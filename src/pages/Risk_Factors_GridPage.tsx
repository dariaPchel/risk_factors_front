import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Spinner } from 'react-bootstrap';
import type { RootState, AppDispatch } from '../store/Risk_Factors_store';
import {
  fetchRiskFactorsThunk,
  deleteRiskFactorThunk,
  setMaxAge,
} from '../slices/Risk_Factors_Slice';
import { AgeFilter } from '../components/Risk_Factors_AgeFilter';
import { RiskCard } from '../components/Risk_Factors_RiskCard';
import { Pagination } from '../components/Risk_Factors_Pagination';

export const GridPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { items, loading, maxAge, likedIds, page, totalPages, total, queryMs } = useSelector(
    (state: RootState) => state.riskFactors
  );
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  const [tempMaxAge, setTempMaxAge] = useState(maxAge);

  // При возврате на страницу сохраняются и фильтр, и номер страницы из Redux
  useEffect(() => {
    dispatch(fetchRiskFactorsThunk({ maxAge, page }));
  }, []);

  const handleApply = () => {
    dispatch(setMaxAge(tempMaxAge));
    dispatch(fetchRiskFactorsThunk({ maxAge: tempMaxAge, page: 1 }));
  };

  const handlePageChange = (p: number) => {
    dispatch(fetchRiskFactorsThunk({ maxAge, page: p }));
    window.scrollTo({ top: 0 });
  };

  const handleCardClick = (id: number) => {
    navigate(`/risk_factors_feed/${id}`);
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Удалить карточку?')) {
      dispatch(deleteRiskFactorThunk(id));
    }
  };

  return (
    <div className="grid-container">
      <AgeFilter
        maxAge={tempMaxAge}
        onChange={(value) => setTempMaxAge(value)}
        onApply={handleApply}
      />

      <p className="grid-info">
        Найдено: {total}
        {queryMs !== null && ` · запрос к БД: ${queryMs.toFixed(1)} мс`}
      </p>

      {loading && (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spinner animation="border" style={{ color: '#00ABAA' }} />
        </div>
      )}

      <div className="grid-cards">
        {!loading && items.length === 0 && (
          <p className="grid-empty">Нет карточек для возраста до {maxAge} лет</p>
        )}
        {!loading &&
          items.map((factor) => (
            <div key={factor.id} className="grid-card-wrapper">
              <RiskCard
                factor={factor}
                onClick={handleCardClick}
                isLiked={likedIds.includes(factor.id)}
              />
              {isAuthenticated && factor.is_creator === 1 && (
                <button className="btn-delete" onClick={() => handleDelete(factor.id)}>
                  Удалить
                </button>
              )}
            </div>
          ))}
      </div>

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={handlePageChange} />
    </div>
  );
};