import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getAssetUrl } from '../config/assetConfig';

/**
 * Chức năng: Component hiển thị chi tiết chỉ số và tiến trình của người dùng
 * Input: Không có
 * Output: JSX giao diện Profile
 */
function ProfileDashboard() {
  const { user, authFetch } = useAuth();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const response = await authFetch(`/api/users/${user?.uid}`);
        const data = await response.json();
        setUserData(data);
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setLoading(false);
      }
    }
    if (user) fetchProfile();
  }, [user, authFetch]);

  if (loading) return <div className="text-white">Đang tải hồ sơ...</div>;
  if (!userData) return <div className="text-white">Không tìm thấy dữ liệu người dùng.</div>;

  const totalLearned = Object.keys(userData.completedLessons || {}).length;
  const nextLevelXP = userData.level * 500;
  const progressPercent = Math.min(100, (userData.xp % 500) / 5);

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-8 shadow-2xl">
      <div className="mb-8 flex items-center gap-6">
        <div className="relative">
          <div className="h-24 w-24 overflow-hidden rounded-full border-4 border-emerald-500 bg-slate-800 shadow-lg shadow-emerald-900/20">
            <img 
              src={getAssetUrl(userData.avatar_url || 'avatars/default.png')} 
              alt="Avatar" 
              className="h-full w-full object-cover"
              onError={(e) => { e.target.src = 'https://via.placeholder.com/96?text=User'; }}
            />
          </div>
          <div className="absolute -bottom-2 -right-2 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 font-black text-slate-950 shadow-lg">
            {userData.level}
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">{user?.email?.split('@')[0]}</h2>
          <p className="text-slate-400">Hạng: {userData.rank || 'Tân thủ'}</p>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl bg-slate-950/50 p-6 shadow-inner">
          <p className="text-xs uppercase tracking-widest text-slate-500">Kinh nghiệm</p>
          <div className="mt-4 flex items-end justify-between">
            <p className="text-3xl font-black text-emerald-400">{userData.xp}</p>
            <p className="text-sm text-slate-500">/{nextLevelXP} XP</p>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              className="h-full bg-emerald-500" 
            />
          </div>
        </div>

        <div className="rounded-2xl bg-slate-950/50 p-6 shadow-inner">
          <p className="text-xs uppercase tracking-widest text-slate-500">Tài sản</p>
          <p className="mt-4 text-3xl font-black text-amber-400">{userData.coins} 🪙</p>
          <p className="mt-1 text-sm text-slate-500">Vàng kiếm được từ việc học</p>
        </div>

        <div className="rounded-2xl bg-slate-950/50 p-6 shadow-inner">
          <p className="text-xs uppercase tracking-widest text-slate-500">Đã học</p>
          <p className="mt-4 text-3xl font-black text-blue-400">{totalLearned}</p>
          <p className="mt-1 text-sm text-slate-500">Nội dung đã hoàn thành</p>
        </div>
      </div>
    </div>
  );
}

export default ProfileDashboard;
