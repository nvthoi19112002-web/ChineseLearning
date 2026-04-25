import { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  getIdToken,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth } from '../firebaseConfig';

const AuthContext = createContext(null);

/**
 * Chức năng: Truy cập AuthContext
 * Input: Không có
 * Output: AuthContext value
 */
const useAuth = () => {
  return useContext(AuthContext);
};

/**
 * Chức năng: Cung cấp trạng thái xác thực và chức năng đăng nhập/register/logout
 * Input: children - React node
 * Output: AuthContext.Provider component
 */
function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        const idToken = await getIdToken(currentUser, true);
        setUser({ uid: currentUser.uid, email: currentUser.email });
        setToken(idToken);
      } else {
        setUser(null);
        setToken('');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  /**
   * Chức năng: Đăng nhập user bằng email và mật khẩu
   * Input: email, password
   * Output: Promise với user thông tin
   */
  const login = async (email, password) => {
    const result = await signInWithEmailAndPassword(auth, email, password);
    const idToken = await getIdToken(result.user, true);
    setUser({ uid: result.user.uid, email: result.user.email });
    setToken(idToken);
    return result.user;
  };

  /**
   * Chức năng: Đăng ký user mới bằng email và mật khẩu
   * Input: email, password
   * Output: Promise với user thông tin
   */
  const register = async (email, password) => {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    const idToken = await getIdToken(result.user, true);
    setUser({ uid: result.user.uid, email: result.user.email });
    setToken(idToken);
    return result.user;
  };

  /**
   * Chức năng: Đăng xuất user hiện tại
   * Input: Không có
   * Output: Promise khi hoàn tất
   */
  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setToken('');
  };

  const authFetch = async (url, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(url, { ...options, headers });
    return response;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, authFetch, token }}>
      {children}
    </AuthContext.Provider>
  );
}

export { AuthProvider, useAuth };
