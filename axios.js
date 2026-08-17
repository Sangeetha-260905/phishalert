// axios.js - Base configuration for all API calls

import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',  // Your backend URL
});

// Automatically attach the JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;