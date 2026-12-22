import { useState } from 'react';
import { useDispatch, useStore } from 'react-redux';
import type { RootState } from './store';
import type { RiskFactor } from './api';
import { setEmbeddings } from './riskFactorsSlice';
import { embedImage, embedText, similarity } from './clip';

const THRESHOLD = 0.22; // порог близости
const TOP_K = 5;        // максимум результатов

export const useImageSearch = (loadAll: () => Promise<RiskFactor[]>) => {
  const dispatch = useDispatch();
  const store = useStore<RootState>();
  const [results, setResults] = useState<(RiskFactor & { score: number })[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [inputKey, setInputKey] = useState(0);

  const run = async (file: File) => {
    setBusy(true);
    setError('');
    try {
      const all = (await loadAll()).filter((f) => f.description_en);
      if (!all.length) throw new Error('Сервер не вернул description_en');

      // считаем только то, чего ещё нет в Redux
      const cache = store.getState().riskFactors.embeddingsCache;
      const fresh: Record<number, number[]> = {};
      for (const f of all) {
        if (!cache[f.id]) fresh[f.id] = await embedText(f.description_en);
      }
      dispatch(setEmbeddings(fresh));

      const query = await embedImage(file);
      const scored = all
        .map((f) => ({ f, score: similarity(query, cache[f.id] ?? fresh[f.id]) }))
        .sort((a, b) => b.score - a.score);
      console.table(scored.map((s) => ({ name: s.f.name, score: s.score.toFixed(3) })));
      setResults(scored.filter((s) => s.score >= THRESHOLD).slice(0, TOP_K).map((s) => ({ ...s.f, score: s.score })));
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setResults(null);
    setError('');
    setInputKey((k) => k + 1);
  };

  return { results, busy, error, inputKey, run, reset };
};
