import { fetch } from '@tauri-apps/plugin-http';

const API_BASE_URL = 'http://10.0.0.213:3000/api';

// картинки с адресом localhost подменяем на IP сервера
export const fixUrl = (url?: string) =>
  url?.replace(/localhost|127\.0\.0\.1/, new URL(API_BASE_URL).hostname);

const getJson = async (url: string) => {
  const response = await fetch(url, { method: 'GET' });
  if (!response.ok) throw new Error(`Ошибка сервера: ${response.status}`);
  return response.json();
};

export interface RiskFactor {
  id: number;
  name: string;
  description: string;
  description_en: string;
  age: number;
  bmi: number;
  image_url: string;
  video_url: string;
  likes_count: number;
  status: string;
  is_liked?: number;
  is_creator?: number;
}

export const getRiskFactors = async (maxAge?: number, page = 1, limit = 12) => {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (maxAge !== undefined) params.set('maxAge', String(maxAge));

  return getJson(`${API_BASE_URL}/risk_factors?${params}`);
};

export const getRiskFactorById = async (id: number) =>
  getJson(`${API_BASE_URL}/risk_factors/feed/${id}`);
