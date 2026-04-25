import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Flashcard from '../components/Flashcard';
import ProfileDashboard from '../components/ProfileDashboard';
import LanguageSwitcher from '../components/LanguageSwitcher';

/**
 * Chức năng: Trang chính của ứng dụng sau khi login
 * Input: Không có
 * Output: JSX trang Home
 */
function Home() {
  const { user, authFetch, logout } = useAuth();
  const [contents, setContents] = useState([]);
  const [userData, setUserData] = useState({ xp: 0, coins: 0, level: 1 });
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    async function loadData() {
      try {
        const [cardsRes, userRes] = await Promise.all([
          authFetch('/api/learning-content'),
          authFetch(`/api/users/${user?.uid}`),
        ]);

        if (!cardsRes.ok || !userRes.ok) {
          throw new Error('Không tải được dữ liệu người dùng.');
        }

        const cardsJson = await cardsRes.json();
        const userJson = await userRes.json();

        setContents(cardsJson.flashcards || []);
        setUserData(userJson);
        setProgress(Math.min(100, ((userJson.xp || 0) % 500) / 5));
      } catch (err) {
        console.error(err);
        setError('Không tải được nội dung học.');
      } finally {
        setLoading(false);
      }
    }

    if (user) {
      loadData();
    }
  }, [user, authFetch]);

  const handleLearned = (contentId, reward = { xp: 0, coins: 0 }) => {
    setContents((prev) => prev.map((item) => (item.id === contentId ? { ...item, learned: true } : item)));
    setUserData((prev) => ({ ...prev, xp: prev.xp + reward.xp, coins: prev.coins + reward.coins }));
    setProgress((prev) => Math.min(100, prev + reward.xp / 2));
  };

  const gameCards = [
    {
      id: 'vocab-palace',
      title: 'Cung Điện Từ Vựng',
      description: 'Luyện tập hán tự, từ vựng và câu mẫu.',
      icon: '🏛️',
      color: 'from-emerald-500 to-teal-600',
      action: () => {
        const section = document.getElementById('learning-section');
        section?.scrollIntoView({ behavior: 'smooth' });
      },
    },
    {
      id: 'quiz-arena',
      title: 'Đấu Trường Vượt Ải',
      description: 'Thử thách kiến thức, nhận thưởng XP và Vàng.',
      icon: '⚔️',
      color: 'from-rose-500 to-orange-600',
      action: () => navigate('/arena'),
    },
    {
      id: 'treasure-hunt',
      title: 'Kho Báu Huyền Thoại',
      description: 'Mua sắm trang bị và vật phẩm quý hiếm.',
      icon: '💎',
      color: 'from-amber-400 to-yellow-600',
      action: () => navigate('/shop'),
    },
    {
      id: 'forge',
      title: 'Tiệm Rèn Trang Bị',
      description: 'Nâng cấp vũ khí và giáp trụ của bạn.',
      icon: '⚒️',
      color: 'from-blue-500 to-indigo-600',
      action: () => navigate('/forge'),
    },
    {
      id: 'progression',
      title: 'Hành Trang & Hồ Sơ',
      description: 'Quản lý nhân vật và vật phẩm của bạn.',
      icon: '🎒',
      color: 'from-purple-500 to-fuchsia-600',
      action: () => navigate('/inventory'),
    },
  ];

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <div className="mb-8 flex justify-end">
        <LanguageSwitcher />
      </div>
      <section className="mb-8 flex flex-col gap-6 rounded-3xl border border-slate-700 bg-slate-900/80 p-8 shadow-xl shadow-slate-900/30">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">Trò chơi Hán Ngữ Cày Cuốc</p>
            <h1 className="mt-4 text-4xl font-black text-white sm:text-5xl">KỶ NGUYÊN HÁN NGỮ</h1>
            <p className="mt-4 max-w-2xl text-slate-300">Chuyển trải nghiệm học sang chế độ cày cuốc: Học tập - Cày vàng - Rèn trang bị.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={logout}
              className="rounded-3xl bg-rose-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rose-400"
            >
              Đăng xuất
            </button>
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="rounded-3xl bg-slate-700 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-600"
            >
              Đổi tài khoản
            </button>
          </div>
        </div>

        <div className="grid gap-6">
          <ProfileDashboard />
        </div>
      </section>

      {/* Game Cards Grid */}
      <section className="mb-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {gameCards.map((card) => (
          <button
            key={card.id}
            onClick={card.action}
            className="group relative overflow-hidden rounded-3xl border border-slate-700 bg-slate-900/50 p-6 text-left transition-all duration-300 hover:-translate-y-2 hover:border-emerald-500/50 hover:bg-slate-800/80"
          >
            <div className={`absolute -right-4 -top-4 text-8xl opacity-10 transition-transform duration-500 group-hover:scale-125 group-hover:opacity-20`}>
              {card.icon}
            </div>
            <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${card.color} text-2xl shadow-lg`}>
              {card.icon}
            </div>
            <h3 className="text-xl font-bold text-white">{card.title}</h3>
            <p className="mt-2 text-sm text-slate-400">{card.description}</p>
            <div className="mt-6 flex items-center gap-2 text-sm font-bold text-emerald-400 transition-colors group-hover:text-emerald-300">
              VÀO CHƠI
              <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </div>
          </button>
        ))}
      </section>

      <div id="learning-section" className="mt-12">
        <div className="mb-6">
          <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">Cung Điện Từ Vựng</p>
          <h2 className="mt-3 text-3xl font-bold text-white">Nội Dung Đào Luyện</h2>
        </div>
        <section className="grid gap-6 lg:grid-cols-3">
          {loading ? (
            <div className="col-span-full rounded-3xl bg-slate-950/80 p-8 text-slate-300">Đang tải nội dung...</div>
          ) : error ? (
            <div className="col-span-full rounded-3xl bg-rose-500/10 p-8 text-rose-300">{error}</div>
          ) : (
            contents.slice(0, 3).map((item) => (
              <Flashcard key={item.id} content={item} onLearned={handleLearned} />
            ))
          )}
        </section>
      </div>
    </main>
  );
}

export default Home;
