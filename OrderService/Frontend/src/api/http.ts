import axios from 'axios';

export const http = axios.create({
  baseURL: 'https://localhost:7104/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});
