import api from './axios';
import type { RiskFactor } from '../modules/Risk_Factors_mock';

export const getRiskFactorsApi = (maxAge?: number, page = 1, limit = 12) =>
  api.get<{ data: RiskFactor[]; total: number; page: number; limit: number; query_ms: number }>(
    '/risk_factors',
    { params: { maxAge, page, limit } }
  );

export const getSessionId = (): string => {
  let id = localStorage.getItem('sessionId');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('sessionId', id);
  }
  return id;
};

export const getFeedApi = () =>
  api.get<{ batch: number; data: RiskFactor[] }>('/feed', { params: { sid: getSessionId() } });

export const nextFeedApi = () =>
  api.post<{ batch: number; data: RiskFactor[] }>('/feed/next', null, { params: { sid: getSessionId() } });

export const addRiskFactorApi = (formData: FormData) =>
  api.post<{ data: RiskFactor }>('/risk_factors', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const publishRiskFactorApi = (id: number, formData: FormData) =>
  api.put(`/risk_factors/${id}/publish`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const deleteRiskFactorApi = (id: number) =>
  api.delete(`/risk_factors/${id}`);

export const likeRiskFactorApi = (id: number, action: 0 | 1) =>
  api.post(`/risk_factors/${id}/like`, { action });

export const loginApi = (credentials: { email: string; password: string }) =>
  api.post<{ access_token: string }>('/users/login', credentials);

export const logoutApi = () =>
  api.post('/users/logout');