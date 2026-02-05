import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  timeout: 10000,
});

export const fetchTasks = async () => {
  const res = await api.get('/tasks');
  return res.data.data;
};

export const fetchConfig = async () => {
  const res = await api.get('/config');
  return res.data.data;
};

export const updateConfig = async (config: any) => {
  const res = await api.put('/config', config);
  return res.data.data;
};
