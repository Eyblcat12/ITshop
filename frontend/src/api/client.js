// Axios instance dùng chung: tự gắn JWT vào header và chuẩn hoá thông báo lỗi
import axios from 'axios';

// Khi build production có thể đặt VITE_API_URL (vd: https://itshop-api.onrender.com/api)
const API_URL = import.meta.env.VITE_API_URL || '/api';
// Gốc của backend để hiển thị ảnh upload (bỏ đuôi /api)
const SERVER_URL = API_URL.replace(/\/api\/?$/, '');

const api = axios.create({ baseURL: API_URL });

export const TOKEN_KEY = 'itshop_token';

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Lấy câu thông báo lỗi từ response của backend
export const errorMessage = (err) => err?.response?.data?.message || err.message || 'Có lỗi xảy ra';

// Đường dẫn ảnh: ảnh từ backend (/uploads, /images) thì nối thêm SERVER_URL
export const imageUrl = (path) => {
  if (!path) return '/no-image.svg';
  if (/^https?:\/\//.test(path)) return path;
  return `${SERVER_URL}${path}`;
};

export default api;
