import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ContentCardRenderer from './ContentCardRenderer';
import { useAuth } from '../context/AuthContext';

/**
 * Chức năng: Hiển thị flashcard học tập và cho phép người dùng đánh dấu đã học
 * Input: content - object bài học, onLearned - callback
 * Output: JSX của flashcard tương tác
 */
function Flashcard({ content, onLearned }) {
  const [flipped, setFlipped] = useState(false);
  const [learned, setLearned] = useState(Boolean(content.learned));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [rewardPop, setRewardPop] = useState(null);
  const { authFetch } = useAuth();

  const markAsLearned = async () => {
    if (learned || isSaving) return;

    setLearned(true);
    setIsSaving(true);
    setError(null);

    try {
      const response = await authFetch(`/api/learning-content/${content.id}/learn`, {
        method: 'POST',
        body: JSON.stringify({ type: content.type }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || 'Không thể đồng bộ trạng thái.');
      }

      const reward = payload.reward || { xp: 0, coins: 0 };
      setRewardPop(reward);
      setTimeout(() => setRewardPop(null), 2000);
      
      onLearned?.(content.id, reward);
    } catch (err) {
      setLearned(false);
      setError('Không thể lưu trạng thái học. Vui lòng thử lại.');
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="group relative overflow-hidden rounded-3xl border border-slate-700 bg-slate-950/95 p-6 shadow-2xl shadow-slate-950/20 hover:shadow-emerald-500/10 transition-shadow duration-300">
      <AnimatePresence>
        {rewardPop && (
          <motion.div
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: 1, y: -50 }}
            exit={{ opacity: 0 }}
            className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          >
            <div className="flex flex-col items-center gap-2">
              <span className="text-2xl font-black text-emerald-400">+{rewardPop.xp} XP</span>
              <span className="text-2xl font-black text-amber-400">+{rewardPop.coins} 🪙</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className="relative h-72 cursor-pointer"
        onClick={() => setFlipped((prev) => !prev)}
        style={{
          perspective: 1200,
          transformStyle: 'preserve-3d'
        }}
      >
        <div
          className="absolute inset-0 transition-transform duration-500 ease-in-out"
          style={{
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            transformStyle: 'preserve-3d'
          }}
        >
          <ContentCardRenderer content={content} side={flipped ? 'back' : 'front'} />
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <button
          className={`rounded-2xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
            learned
              ? 'bg-emerald-500/90 text-slate-950 shadow-lg shadow-emerald-500/25'
              : 'bg-slate-800 text-slate-200 hover:bg-slate-700 hover:shadow-md'
          }`}
          onClick={markAsLearned}
          disabled={learned || isSaving}
        >
          {learned ? 'Đã học' : isSaving ? 'Đang đồng bộ...' : 'Đánh dấu đã học'}
        </button>
        <span className="rounded-full bg-slate-800 px-3 py-2 text-xs uppercase tracking-[0.25em] text-slate-400">
          {learned ? 'Học xong' : 'Chưa học'}
        </span>
      </div>

      {error && <p className="mt-3 text-sm text-rose-400">{error}</p>}
    </div>
  );
}

export default Flashcard;
