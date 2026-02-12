import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api/',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');  // O usa AuthContext si está disponible
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  },
  error => Promise.reject(error)
);


// Interceptor para errores
api.interceptors.response.use(
  response => response,
  error => {
    console.error('Error en API:', error);
    if (error.code === 'ERR_NETWORK') {
      alert('Error de red: Verifica que el servidor esté corriendo y CORS esté configurado.');
    }
    return Promise.reject(error);
  }
);

export { api };


