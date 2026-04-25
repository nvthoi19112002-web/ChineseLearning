import React from 'react';
import { useLanguage } from '../context/LanguageContext';

/**
 * Chức năng: Component chuyển đổi ngôn ngữ học tập (zh, ja, en, ...)
 * Input: Không có
 * Output: JSX Dropdown chọn ngôn ngữ
 */
function LanguageSwitcher() {
  const { currentLang, switchLanguage } = useLanguage();

  const languages = [
    { code: 'zh', name: 'Tiếng Trung', icon: '🇨🇳' },
    { code: 'ja', name: 'Tiếng Nhật', icon: '🇯🇵' },
    { code: 'en', name: 'Tiếng Anh', icon: '🇺🇸' },
  ];

  return (
    <div className="relative inline-block text-left">
      <select
        value={currentLang}
        onChange={(e) => switchLanguage(e.target.value)}
        className="appearance-none bg-slate-800 border border-slate-700 text-white py-2 pl-4 pr-10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all cursor-pointer font-bold text-sm"
      >
        {languages.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.icon} {lang.name}
          </option>
        ))}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
          <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
        </svg>
      </div>
    </div>
  );
}

export default LanguageSwitcher;
