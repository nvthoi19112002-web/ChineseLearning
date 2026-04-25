import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Flashcard from '../components/Flashcard';
import Quiz from '../components/Quiz';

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

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <section className="mb-8 flex flex-col gap-6 rounded-3xl border border-slate-700 bg-slate-900/80 p-8 shadow-xl shadow-slate-900/30">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">Trò chơi Hán Ngữ Cày Cuốc</p>
            <h1 className="mt-4 text-4xl font-black text-white sm:text-5xl">KỶ NGUYÊN HÁN NGỮ: CẢNH GIỚI ĐẦU TIÊN</h1>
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

        <div className="grid gap-6 lg:grid-cols-[1.6fr_0.9fr]">
          <div className="rounded-3xl bg-slate-950/90 p-6 shadow-inner shadow-slate-950/20">
            <div className="space-y-5">
              <div>
                <p className="text-sm uppercase text-slate-400">Xin chào</p>
                <p className="mt-2 text-2xl font-semibold text-white">{user?.email}</p>
              </div>
              <div className="space-y-3">
                <p className="text-sm uppercase text-slate-400">Tiến trình đào luyện</p>
                <div className="relative overflow-hidden rounded-full bg-slate-700 py-3">
                  <div className="absolute inset-y-0 left-0 rounded-full bg-emerald-400 transition-all duration-700 ease-out" style={{ width: `${progress}%` }} />
                  <div
                    className="absolute top-1/2 -translate-y-1/2 rounded-full bg-emerald-50/90 px-2 py-1 text-slate-950 shadow-lg transition-all duration-700 ease-out"
                    style={{ left: `${progress}%` }}
                  >
                    🛡️
                  </div>
                </div>
                <p className="text-sm text-slate-400">{Math.round(progress)}% hoàn thành hành trình đầu</p>
              </div>
            </div>
          </div>
          <div className="grid gap-4">
            <div className="rounded-3xl bg-slate-950/90 p-6 text-center shadow-inner shadow-slate-950/20">
              <p className="text-sm uppercase text-slate-500">Level</p>
              <p className="mt-2 text-3xl font-semibold text-emerald-400">{userData.level}</p>
            </div>
            <div className="rounded-3xl bg-slate-950/90 p-6 text-center shadow-inner shadow-slate-950/20">
              <p className="text-sm uppercase text-slate-500">Vàng</p>
              <p className="mt-2 text-3xl font-semibold text-amber-400">{userData.coins}</p>
            </div>
          </div>
        </div>
      </section>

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

      <section className="mt-10 rounded-3xl border border-slate-700 bg-slate-900/80 p-8 shadow-xl shadow-slate-900/30">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">Đấu trường thử thách</p>
            <h2 className="mt-3 text-3xl font-bold text-white">Đấu Trường Vượt Ải</h2>
          </div>
          <div className="rounded-3xl bg-slate-950/80 px-4 py-3 text-slate-200">
            <p className="text-xs uppercase text-slate-500">Phần thưởng mỗi câu đúng</p>
            <p className="mt-2 text-lg font-semibold text-emerald-400">Điểm được tính theo loại nội dung</p>
          </div>
        </div>
        <Quiz />
      </section>
    </main>
  );
}

export default Home;
