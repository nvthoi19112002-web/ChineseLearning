import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const LanguageContext = createContext(null);

/**
 * Chức năng: Truy cập LanguageContext
 */
export const useLanguage = () => useContext(LanguageContext);

/**
 * Chức năng: Quản lý ngôn ngữ đang học và đồng bộ với User Profile
 */
export function LanguageProvider({ children }) {
  const { user, authFetch } = useAuth();
  const [currentLang, setCurrentLang] = useState('zh');
  const [learningProgress, setLearningProgress] = useState({ zh: { level: 1, xp: 0 } });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchUserData();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchUserData = async () => {
    try {
      const res = await authFetch(`/api/users/${user.uid}`);
      const data = await res.json();
      setCurrentLang(data.activeLang || 'zh');
      setLearningProgress(data.learningProgress || { zh: { level: 1, xp: 0 } });
    } catch (err) {
      console.error('Failed to fetch user language data:', err);
    } finally {
      setLoading(false);
    }
  };

  const switchLanguage = async (lang) => {
    if (lang === currentLang) return;
    
    try {
      const res = await authFetch(`/api/users/${user.uid}`, {
        method: 'POST',
        body: JSON.stringify({ activeLang: lang })
      });
      if (res.ok) {
        setCurrentLang(lang);
      }
    } catch (err) {
      console.error('Failed to switch language:', err);
    }
  };

  return (
    <LanguageContext.Provider value={{ currentLang, learningProgress, switchLanguage, loading }}>
      {children}
    </LanguageContext.Provider>
  );
}
