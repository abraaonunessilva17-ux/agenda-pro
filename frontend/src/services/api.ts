//Nessa arquivo temos um facilitador de resquisições para o front end.
import axios from "axios";

const baseURL =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.VITE_API_URL ||
  "http://localhost:4000/api";

export const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    // Em Next.js, garantimos que estamos no navegador antes de acessar localStorage
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token"); // ajuste o nome da chave se usar outro no login

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);