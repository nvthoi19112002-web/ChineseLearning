import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * PrivateRoute bảo vệ các route cần auth.
 * Nếu đang tải xác thực, hiển thị loader.
 * Nếu chưa đăng nhập, redirect về /login.
 */
function PrivateRoute({ children }) {
  const { loading, user } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-200">
        Đang kiểm tra xác thực...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default PrivateRoute;
