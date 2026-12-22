import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import { fetchRiskFactorById } from '../riskFactorsSlice';
import './DetailPage.css';

export const DetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { currentFactor, loading } = useSelector((s: RootState) => s.riskFactors);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    if (id) dispatch(fetchRiskFactorById(Number(id)));
  }, [id]);

  if (loading || !currentFactor) {
    return (
      <div className="detail-bg">
        <div className="detail-header">
          <button className="back-btn" onClick={() => navigate(-1)}>← К списку</button>
          <span className="page-title">Подробнее</span>
        </div>
        <p className="loading-text">Загрузка…</p>
      </div>
    );
  }

  return (
    <div className="detail-bg">
      <div className="detail-header">
        <button className="back-btn" onClick={() => navigate(-1)}>← К списку</button>
        <span className="page-title">Подробнее</span>
      </div>

      <div className="detail-card">
        <div className="like-btn" onClick={() => setLiked(!liked)}>
          <span className={liked ? 'heart filled' : 'heart'}>♥</span>
          <span>{currentFactor.likes_count + (liked ? 1 : 0)}</span>
        </div>

        <div className="detail-body">
          {currentFactor.image_url && (
            <img
              src={currentFactor.image_url}
              alt={currentFactor.name}
              className="detail-image"
            />
          )}

          <div className="detail-info">
            <h1 className="detail-name">{currentFactor.name}</h1>

            <div className="detail-specs">
              <div className="spec">
                <div className="spec-label">Возраст</div>
                <div className="spec-value">{currentFactor.age} лет</div>
              </div>
              <div className="spec">
                <div className="spec-label">ИМТ</div>
                <div className="spec-value">{currentFactor.bmi}</div>
              </div>
            </div>

            <p className="detail-description">{currentFactor.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
};