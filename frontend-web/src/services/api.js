import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000
});

// Interceptor para agregar token JWT
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor para manejo de errores
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  login: (username, password) =>
    apiClient.post('/auth/login', { username, password }),
  register: (username, password, email) =>
    apiClient.post('/auth/register', { username, password, email }),
  verifyToken: () => apiClient.get('/auth/verify')
};

// Clientes endpoints
export const clientesAPI = {
  getAll: () => apiClient.get('/clientes'),
  getById: (id) => apiClient.get(`/clientes/${id}`),
  create: (data) => apiClient.post('/clientes', data),
  update: (id, data) => apiClient.put(`/clientes/${id}`, data),
  delete: (id) => apiClient.delete(`/clientes/${id}`)
};

// Ventas endpoints
export const ventasAPI = {
  getProximoNumero: () => apiClient.get('/ventas/proximo-numero'),
  getAll: (filtros = {}) => apiClient.get('/ventas', { params: filtros }),
  getById: (id) => apiClient.get(`/ventas/${id}`),
  create: (data) => apiClient.post('/ventas', data),
  update: (id, data) => apiClient.put(`/ventas/${id}`, data),
  delete: (id) => apiClient.delete(`/ventas/${id}`)
};

// Pagos endpoints
export const pagosAPI = {
  getAll: (filtros = {}) => apiClient.get('/pagos', { params: filtros }),
  registrar: (data) => apiClient.post('/pagos', data),
  getSaldoPendiente: (clienteId) =>
    apiClient.get('/pagos/saldo/pendiente', { params: { clienteId } })
};

// Reportes endpoints
export const reportesAPI = {
  porCliente: (clienteId) => apiClient.get(`/reportes/cliente/${clienteId}`),
  porPeriodo: (desde, hasta) =>
    apiClient.get('/reportes/periodo', { params: { desde, hasta } }),
  productosVendidos: () => apiClient.get('/reportes/productos'),
  tendencia: (periodo = '30') =>
    apiClient.get('/reportes/tendencia', { params: { periodo } })
};

export default apiClient;
