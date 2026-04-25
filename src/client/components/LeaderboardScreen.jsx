import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getAssetUrl } from '../config/assetConfig';

/**
 * Chức năng: Component Hành Trình Công Thành (Leaderboard)
 * Input: Không có
 * Output: JSX giao diện bảng xếp hạng
 */
function LeaderboardScreen() {
  const { user, authFetch } = useAuth();
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await authFetch('/api/leaderboard?limit=10');
      const json = await response.json();
      if (json.success) {
        setLeaderboard(json.data);
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
      <div className="text-xl font-bold animate-pulse text-emerald-400">Đang hiệu triệu anh hùng...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-slate-100">
      <div className="mx-auto max-w-4xl">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-black text-white tracking-tight">HÀNH TRÌNH CÔNG THÀNH</h1>
          <p className="mt-3 text-slate-400">Vinh danh những học giả xuất sắc nhất đại lục</p>
        </header>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/40 overflow-hidden shadow-2xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950/50 border-b border-slate-800">
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-slate-500">Hạng</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-slate-500">Anh hùng</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-slate-500 text-center">Cấp độ</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-slate-500 text-right">Kinh nghiệm (XP)</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((player, index) => (
                <motion.tr
                  key={player.uid}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`border-b border-slate-800/50 transition-colors hover:bg-slate-800/30 ${
                    player.uid === user?.uid ? 'bg-emerald-500/5' : ''
                  }`}
                >
                  <td className="px-6 py-5">
                    <div className={`flex h-8 w-8 items-center justify-center rounded-full font-black text-sm ${
                      index === 0 ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-900/20' :
                      index === 1 ? 'bg-slate-300 text-slate-950 shadow-lg' :
                      index === 2 ? 'bg-orange-400 text-slate-950 shadow-lg' :
                      'text-slate-500'
                    }`}>
                      {index + 1}
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 overflow-hidden rounded-full border-2 border-slate-700 bg-slate-800 shadow-inner">
                        <img
                          src={getAssetUrl(player.avatar_url || 'avatars/default.png')}
                          alt={player.displayName}
                          className="h-full w-full object-cover"
                          onError={(e) => { e.target.src = 'https://via.placeholder.com/40?text=👤'; }}
                        />
                      </div>
                      <div>
                        <p className={`font-bold ${player.uid === user?.uid ? 'text-emerald-400' : 'text-white'}`}>
                          {player.displayName}
                          {player.uid === user?.uid && <span className="ml-2 text-[10px] bg-emerald-500 text-slate-950 px-2 py-0.5 rounded-full uppercase">Bạn</span>}
                        </p>
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest">Học giả</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <span className="rounded-lg bg-slate-950/50 px-3 py-1 text-sm font-bold text-emerald-400 border border-slate-800">
                      Lv.{player.level}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right font-black text-white tabular-nums">
                    {player.xp.toLocaleString()}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-16 text-center">
          <button
            onClick={() => navigate('/')}
            className="group flex items-center justify-center gap-2 mx-auto text-slate-500 hover:text-white transition-colors font-semibold"
          >
            <span className="transition-transform group-hover:-translate-x-1">←</span>
            Quay lại Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

export default LeaderboardScreen;
