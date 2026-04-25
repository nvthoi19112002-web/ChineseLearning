import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

/**
 * Chức năng: Component QuizArena để học tập và kiếm thưởng từ learning_content
 * Input: Không có
 * Output: JSX giao diện quiz arena
 */
function QuizArena() {
  const { authFetch, user } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [totalXP, setTotalXP] = useState(0);
  const [totalCoins, setTotalCoins] = useState(0);
  const [flashState, setFlashState] = useState(null);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [difficulty, setDifficulty] = useState('medium');

  useEffect(() => {
    loadQuiz();
  }, [difficulty]);

  /**
   * Chức năng: Tải quiz từ backend dựa trên difficulty
   * Input: Không có
   * Output: Không có
   */
  const loadQuiz = async () => {
    try {
      setLoading(true);
      setError(null);
      // For now, use existing quiz endpoint. Later we can add generateQuiz API
      const response = await authFetch('/api/quiz');
      const data = await response.json();
      setQuestions(data.questions || []);
      setCurrentIndex(0);
      setTotalXP(0);
      setTotalCoins(0);
      setFinished(false);
    } catch (err) {
      console.error(err);
      setError('Không tải được quiz arena.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Chức năng: Xử lý câu trả lời và thưởng cho user
   * Input: choice - string (lựa chọn của user)
   * Output: Không có
   */
  const handleAnswer = async (choice) => {
    if (finished || loading || !questions.length) return;

    const current = questions[currentIndex];
    const isCorrect = choice === current.answer;

    if (isCorrect) {
      // Get reward based on content type
      const reward = await rewardUser(current.type);
      if (reward) {
        setTotalXP(prev => prev + reward.xp);
        setTotalCoins(prev => prev + reward.coins);
        setFlashState('correct');
      } else {
        setFlashState('error');
      }
    } else {
      setFlashState('wrong');
    }

    setTimeout(() => {
      setFlashState(null);
      if (currentIndex + 1 < questions.length) {
        setCurrentIndex(prev => prev + 1);
      } else {
        setFinished(true);
      }
    }, 1500);
  };

  /**
   * Chức năng: Thưởng cho user dựa trên loại content
   * Input: type - string (hanzi, vocab, sentence)
   * Output: Object reward hoặc null nếu lỗi
   */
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

  /**
   * Chức năng: Render UI cho câu hỏi dựa trên type
   * Input: question - object
   * Output: JSX cho câu hỏi
   */
  const renderQuestionUI = (question) => {
    switch (question.type) {
      case 'hanzi':
        return (
          <div className="text-center">
            <div className="text-6xl font-bold text-white mb-4">{question.prompt.split(': ')[1]}</div>
            <p className="text-slate-400">Chọn nghĩa đúng cho hán tự này</p>
          </div>
        );

      case 'vocab':
        return (
          <div className="text-center">
            <div className="text-4xl font-bold text-white mb-2">{question.prompt.split(': ')[1]}</div>
            <p className="text-slate-400">Chọn nghĩa đúng cho từ vựng này</p>
          </div>
        );

      case 'sentence':
        return (
          <div className="text-center">
            <div className="text-xl text-white mb-4 italic">"{question.prompt}"</div>
            <p className="text-slate-400">Chọn bản dịch đúng cho câu này</p>
          </div>
        );

      default:
        return (
          <div className="text-center">
            <div className="text-2xl font-bold text-white mb-4">{question.prompt}</div>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-slate-200">Đang tải Đấu Trường Vượt Ải...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-rose-400">{error}</div>
      </div>
    );
  }

  if (!questions.length) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-slate-300">Chưa có câu hỏi để hiển thị trong Đấu Trường.</div>
      </div>
    );
  }

  const current = questions[currentIndex];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-white mb-2">ĐẤU TRƯỜNG VƯỢT ẢI</h1>
          <p className="text-slate-400">Tiêu thụ tri thức, kiếm thưởng vàng và XP</p>
        </div>

        {/* Difficulty Selector */}
        <div className="flex justify-center mb-6">
          <div className="bg-slate-900/90 rounded-3xl p-1">
            {['easy', 'medium', 'hard'].map((diff) => (
              <button
                key={diff}
                onClick={() => setDifficulty(diff)}
                className={`px-4 py-2 rounded-2xl text-sm font-semibold transition ${
                  difficulty === diff
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {diff === 'easy' ? 'Dễ' : diff === 'medium' ? 'Trung bình' : 'Khó'}
              </button>
            ))}
          </div>
        </div>

        {/* Progress and Rewards */}
        <div className="grid gap-4 lg:grid-cols-[1fr_auto] mb-8">
          <div>
            <p className="text-sm uppercase text-emerald-400">
              Câu hỏi {currentIndex + 1}/{questions.length}
            </p>
            <div className="mt-2 bg-slate-700 rounded-full h-2">
              <div
                className="bg-emerald-400 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>
          <div className="bg-slate-900/90 rounded-3xl p-4">
            <p className="text-xs uppercase text-slate-500">Tiền thưởng trận này</p>
            <p className="text-xl font-semibold text-emerald-400">{totalXP} XP</p>
            <p className="text-lg font-semibold text-amber-400">{totalCoins} vàng</p>
          </div>
        </div>

        {/* Question */}
        <div className="bg-slate-900/90 rounded-3xl p-8 mb-8">
          {renderQuestionUI(current)}
        </div>

        {/* Choices */}
        <div className="grid gap-4 sm:grid-cols-2 mb-8">
          {current.choices.map((choice, index) => (
            <button
              key={index}
              onClick={() => handleAnswer(choice)}
              className="bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700 hover:border-emerald-400 rounded-3xl p-4 text-left transition-all duration-200"
            >
              <span className="text-slate-100">{choice}</span>
            </button>
          ))}
        </div>

        {/* Feedback */}
        {flashState && (
          <div className={`rounded-3xl p-6 text-center text-lg font-semibold mb-8 transition-all duration-300 ${
            flashState === 'correct'
              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400'
              : flashState === 'wrong'
              ? 'bg-rose-500/15 text-rose-300 border border-rose-400'
              : 'bg-yellow-500/15 text-yellow-300 border border-yellow-400'
          }`}>
            {flashState === 'correct' && 'Chính xác! Phần thưởng đã được thêm vào tài khoản.'}
            {flashState === 'wrong' && 'Sai rồi! Hãy học thêm và thử lại.'}
            {flashState === 'error' && 'Có lỗi khi cập nhật phần thưởng.'}
          </div>
        )}

        {/* Finished */}
        {finished && (
          <div className="bg-slate-900/90 rounded-3xl p-8 text-center">
            <h2 className="text-2xl font-bold text-white mb-4">Hoàn thành Đấu Trường!</h2>
            <p className="text-slate-400 mb-6">
              Bạn đã vượt qua {questions.length} câu hỏi và kiếm được {totalXP} XP cùng {totalCoins} vàng.
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => loadQuiz()}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-6 py-3 rounded-3xl font-semibold transition"
              >
                Chơi lại
              </button>
              <button
                onClick={() => window.history.back()}
                className="bg-slate-700 hover:bg-slate-600 text-slate-200 px-6 py-3 rounded-3xl font-semibold transition"
              >
                Về Dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default QuizArena;