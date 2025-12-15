// src/api/axios.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://9v75jts3-7020.asse.devtunnels.ms/api',
  headers: {
    'Content-Type': 'application/json',
  },
});
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response) {
      console.error('API Error:', {
        status: error.response.status,
        data: error.response.data,
        headers: error.response.headers
      });
    }
    return Promise.reject(error);
  }
);

export default api;
