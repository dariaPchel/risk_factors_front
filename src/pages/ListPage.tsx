import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import { fetchRiskFactors, setMaxAge } from '../riskFactorsSlice';
import { getRiskFactors, type RiskFactor } from '../api';
import { Photo } from '../Media';
import { useImageSearch } from '../useImageSearch';
import { Shell } from '../Shell';

export const ListPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { items, loading, maxAge, page, totalPages, error } = useSelector((s: RootState) => s.riskFactors);
  const [tempMaxAge, setTempMaxAge] = useState(maxAge);
  const [file, setFile] = useState<File | null>(null);

  const search = useImageSearch(() => getRiskFactors(maxAge, 1, 100).then((r) => r.data));
  const shown: (RiskFactor & { score?: number })[] = search.results ?? items;

  useEffect(() => {
    dispatch(fetchRiskFactors({ maxAge, page }));
  }, []);

  const goTo = (p: number) => dispatch(fetchRiskFactors({ maxAge, page: p }));

  const handleApply = () => {
    search.reset();
    setFile(null);
    dispatch(setMaxAge(tempMaxAge));
    dispatch(fetchRiskFactors({ maxAge: tempMaxAge, page: 1 }));
  };

  return (
    <Shell>
      <div className="panels">
        <section className="panel">
          <h2>Фильтр по возрасту пациентов</h2>
          <div className="row-flex">
            <input type="range" min={0} max={100} value={tempMaxAge}
              onChange={(e) => setTempMaxAge(Number(e.target.value))} />
            <span className="value">{tempMaxAge}</span>
            <button className="main" onClick={handleApply}>Применить</button>
          </div>
        </section>

        <section className="panel">
          <h2>Поиск по изображению</h2>
          <div className="row-flex">
            <label className="outline">
              Выбрать файл
              <input key={search.inputKey} type="file" accept="image/*" hidden
                onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            </label>
            <button className="main" disabled={!file || search.busy}
              onClick={() => file && search.run(file)}>
              {search.busy ? 'Ищем…' : 'Найти похожее'}
            </button>
          </div>
          <div className="file">{file?.name}</div>
        </section>
      </div>

      {(error || search.error) && <p style={{ color: 'red' }}>{error || search.error}</p>}
      {loading && <p>Загрузка…</p>}
      {search.results?.length === 0 && <p>Похожих карточек не найдено</p>}

      <div className="cards">
        {shown.map((f) => (
          <article className="item" key={f.id} onClick={() => navigate(`/detail/${f.id}`)}>
            <Photo url={f.image_url} alt={f.name} />
            <div>
              {f.name}
              <p>
                <span>♡ {f.likes_count}</span>
                {f.score !== undefined && <span>Сходство CLIP: {f.score.toFixed(3)}</span>}
              </p>
            </div>
          </article>
        ))}
      </div>

      {!search.results && (
        <div className="pages">
          <button disabled={page <= 1} onClick={() => goTo(1)}>«</button>
          <button disabled={page <= 1} onClick={() => goTo(page - 1)}>‹</button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button key={p} className={p === page ? 'active' : ''} onClick={() => goTo(p)}>{p}</button>
          ))}
          <button disabled={page >= totalPages} onClick={() => goTo(page + 1)}>›</button>
          <button disabled={page >= totalPages} onClick={() => goTo(totalPages)}>»</button>
        </div>
      )}
    </Shell>
  );
};