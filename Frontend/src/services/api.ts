import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:4001/api",
});

// Before each request, add the token (if the user is logged in)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
