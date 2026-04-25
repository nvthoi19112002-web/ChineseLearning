import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

/**
 * Chức năng: Hiển thị quiz challenge và đồng bộ phần thưởng
 * Input: Không có
 * Output: JSX quiz thao tác
 */
function Quiz() {
  const { authFetch, user } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [xp, setXp] = useState(0);
  const [coins, setCoins] = useState(0);
  const [flashState, setFlashState] = useState(null);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadQuiz() {
      try {
        const response = await authFetch('/api/quiz');
        const data = await response.json();
        setQuestions(data.questions || []);
      } catch (err) {
        console.error(err);
        setError('Không tải được quiz.');
      } finally {
        setLoading(false);
      }
    }

    loadQuiz();
  }, []);

  const rewardUser = async (type) => {
    try {
      const response = await authFetch(`/api/users/${user?.uid}/reward`, {
        method: 'POST',
        body: JSON.stringify({ type }),
      });

      if (!response.ok) {
        throw new Error('Could not sync reward');
      }

      const payload = await response.json();
      return payload.reward || { xp: 0, coins: 0 };
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const handleAnswer = async (choice) => {
    if (finished || loading || !questions.length) return;

    const current = questions[currentIndex];
    const correct = choice === current.answer;

    if (correct) {
      setXp((prev) => prev + 10);
      setCoins((prev) => prev + 5);
      setFlashState('correct');
      const reward = await rewardUser(current.type);
      if (!reward) {
        setXp((prev) => Math.max(0, prev - 10));
        setCoins((prev) => Math.max(0, prev - 5));
        setFlashState('error');
      } else {
        setXp(reward.xp);
        setCoins(reward.coins);
      }
    } else {
      setFlashState('wrong');
    }

    setTimeout(() => {
      setFlashState(null);
      if (currentIndex + 1 < questions.length) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        setFinished(true);
      }
    }, 650);
  };

  if (loading) {
    return <div className="rounded-3xl bg-slate-950/90 p-8 text-slate-300">Đang tải Quiz...</div>;
  }

  if (error) {
    return <div className="rounded-3xl bg-slate-950/90 p-8 text-rose-400">{error}</div>;
  }

  if (!questions.length) {
    return <div className="rounded-3xl bg-slate-950/90 p-8 text-slate-300">Chưa có câu hỏi để hiển thị.</div>;
  }

  const current = questions[currentIndex];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
        <div>
          <p className="text-sm uppercase text-emerald-400">Câu hỏi {currentIndex + 1}/{questions.length}</p>
          <h3 className="mt-3 text-2xl font-semibold text-white">{current.prompt}</h3>
          <p className="mt-2 text-slate-400">Phiên âm: {current.pinyin || 'Không có'}</p>
        </div>
        <div className="rounded-3xl bg-slate-950/90 p-4 text-slate-200">
          <p className="text-xs uppercase text-slate-500">Tiền thưởng hiện tại</p>
          <p className="mt-2 text-xl font-semibold text-emerald-400">{xp} XP</p>
          <p className="text-lg font-semibold text-amber-400">{coins} vàng</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {current.choices.map((choice) => (
          <button
            key={choice}
            onClick={() => handleAnswer(choice)}
            className="rounded-3xl border border-slate-700 bg-slate-900/95 px-5 py-4 text-left text-slate-100 transition-all duration-200 hover:border-emerald-400 hover:bg-slate-800"
          >
            {choice}
          </button>
        ))}
      </div>

      {flashState && (
        <div
          className={`rounded-3xl p-4 text-center text-lg font-semibold transition-all duration-300 ${
            flashState === 'correct'
              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400'
              : flashState === 'wrong'
              ? 'bg-rose-500/15 text-rose-300 border border-rose-400'
              : 'bg-yellow-500/15 text-yellow-300 border border-yellow-400'
          }`}
        >
          {flashState === 'correct' && 'Chính xác! Reward đã cập nhật.'}
          {flashState === 'wrong' && 'Sai rồi! Cố gắng lần sau.'}
          {flashState === 'error' && 'Đã có lỗi khi đồng bộ phần thưởng.'}
        </div>
      )}

      {finished && (
        <div className="rounded-3xl bg-slate-950/90 p-6 text-slate-100">
          <p className="text-xl font-semibold text-white">Hoàn thành Đấu Trường!</p>
          <p className="mt-3 text-slate-400">Bạn kiếm được {xp} XP và {coins} vàng trong màn này.</p>
        </div>
      )}
    </div>
  );
}

export default Quiz;
