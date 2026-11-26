// Quản lý trạng thái đăng nhập toàn ứng dụng
import {
  createContext, useCallback, useContext, useEffect, useMemo, useState,
} from 'react';
import api, { TOKEN_KEY } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // đang kiểm tra token lúc mở web

  // Lấy thông tin user hiện tại từ token đã lưu
  const refreshUser = useCallback(async () => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setUser(null);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data);
    } catch {
      localStorage.removeItem(TOKEN_KEY); // token hết hạn
      setUser(null);
    }
  }, []);

  useEffect(() => {
    refreshUser().finally(() => setLoading(false));
  }, [refreshUser]);

  // Lưu token + user sau khi đăng nhập/đăng ký thành công
  const saveSession = useCallback(({ token, user: u }) => {
    localStorage.setItem(TOKEN_KEY, token);
    setUser(u);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  // Kiểm tra quyền trong trang quản trị
  const can = useCallback((permission) => {
    if (!user || !user.isStaff) return false;
    if (user.permissions === 'all' || !permission) return true;
    return user.permissions.includes(permission);
  }, [user]);

  const value = useMemo(() => ({
    user, setUser, loading, saveSession, logout, refreshUser, can,
  }), [user, loading, saveSession, logout, refreshUser, can]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
