// This file creates one Axios instance that the whole app uses.
// It automatically attaches the JWT token (if present) to every request.

import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000",
});

// Runs before every request is sent
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
