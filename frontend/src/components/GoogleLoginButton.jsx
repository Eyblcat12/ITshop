// Nút "Đăng nhập với Google" (OAuth 2.0).
// Google trả về credential (ID token) -> gửi lên backend để xác minh và tạo phiên đăng nhập.
import { GoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';

const enabled = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);

export default function GoogleLoginButton({ onSuccess }) {
  const { saveSession } = useAuth();
  if (!enabled) {
    return <p className="small text-secondary text-center mb-0">(Đăng nhập Google: cần cấu hình VITE_GOOGLE_CLIENT_ID)</p>;
  }

  const handleSuccess = async (response) => {
    try {
      const { data } = await api.post('/auth/google', { credential: response.credential });
      saveSession(data);
      toast.success(`Xin chào ${data.user.fullName}`);
      onSuccess?.(data.user);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div className="d-flex justify-content-center">
      <GoogleLogin onSuccess={handleSuccess} onError={() => toast.error('Đăng nhập Google thất bại')} text="continue_with" locale="vi" />
    </div>
  );
}
