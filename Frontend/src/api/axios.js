
import axios from "axios";

const API = axios.create({
  // baseURL: "http://localhost:5000/api",
  baseURL: "https://erakshak-e84k.onrender.com/api",
});

API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("erakshakToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default API;
