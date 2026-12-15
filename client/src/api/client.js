import axios from 'axios';

export const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 20000,
  headers: { Accept: 'application/json' },
});

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  if (error.code === 'ECONNABORTED') return 'The request timed out. Please check your connection and try again.';
  if (!error.response) return 'We could not reach the server. Check your connection and try again.';
  return error.response.data?.message || error.message || fallback;
}

export function getFieldErrors(error) {
  const list = error?.response?.data?.errors;
  if (!Array.isArray(list)) return {};
  return list.reduce((accumulator, item) => {
    if (item?.field && !accumulator[item.field]) accumulator[item.field] = item.message;
    return accumulator;
  }, {});
}

export function getErrorStatus(error) {
  return error?.response?.status;
}
