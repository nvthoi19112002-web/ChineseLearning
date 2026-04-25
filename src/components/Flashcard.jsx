const { useState } = React;
const { motion } = window.FramerMotion;

const Flashcard = ({ content, onLearned }) => {
  const [flipped, setFlipped] = useState(false);
  const [learned, setLearned] = useState(Boolean(content.learned));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);

  const markAsLearned = async () => {
    if (learned || isSaving) return;

    setLearned(true);
    setIsSaving(true);
    setError(null);

    try {
      const response = await fetch(`/api/learning-content/${content.id}/learn`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: 'demo-user', type: content.type }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || 'Không thể đồng bộ trạng thái.');
      }

      onLearned?.(content.id, payload.reward || { xp: 0, coins: 0 });
    } catch (err) {
      setLearned(false);
      setError('Không thể lưu trạng thái học. Vui lòng thử lại.');
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <motion.div
      whileHover={{ y: -8 }}
      className="group relative overflow-hidden rounded-3xl border border-slate-700 bg-slate-950/95 p-6 shadow-2xl shadow-slate-950/20"
    >
      <motion.div
        className="relative h-72 cursor-pointer"
        onClick={() => setFlipped((prev) => !prev)}
        style={{ perspective: 1200 }}
      >
        <motion.div
          className="absolute inset-0"
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.55 }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          <ContentCardRenderer content={content} side={flipped ? 'back' : 'front'} />
        </motion.div>
      </motion.div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <button
          className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${learned ? 'bg-emerald-500/90 text-slate-950' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'}`}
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
    </motion.div>
  );
};
