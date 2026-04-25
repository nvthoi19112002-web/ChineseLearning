import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getAssetUrl } from '../config/assetConfig';

/**
 * Chức năng: Component Đấu Trường Sinh Tử (Combat Arena)
 * Cơ chế: Quiz-based RPG combat
 */
function CombatArena() {
  const { user, authFetch } = useAuth();
  const { currentLang } = useLanguage();
  const navigate = useNavigate();
  
  const [battle, setBattle] = useState(null);
  const [quiz, setQuiz] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userHP, setUserHP] = useState(100);
  const [monsterHP, setMonsterHP] = useState(100);
  const [loading, setLoading] = useState(true);
  const [finished, setFinished] = useState(false);
  const [actionText, setActionText] = useState('');

  useEffect(() => {
    initBattle();
  }, [currentLang]);

  const initBattle = async () => {
    setLoading(true);
    try {
      // 1. Lấy bộ câu hỏi
      const quizRes = await authFetch(`/api/quiz?lang=${currentLang}&difficulty=medium`);
      const quizData = await quizRes.json();
      setQuiz(quizData.questions || []);

      // 2. Khởi tạo trận đấu (giả định có monster ID 'slime_1')
      const battleRes = await authFetch('/api/battle/start', {
        method: 'POST',
        body: JSON.stringify({ monsterId: 'slime_1' })
      });
      const battleData = await battleRes.json();
      
      if (battleData.success) {
        setBattle(battleData);
        setUserHP(battleData.user.hp);
        setMonsterHP(battleData.monster.hp);
      }
    } catch (err) {
      console.error('Battle init failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (choice) => {
    const currentQuestion = quiz[currentIdx];
    const isCorrect = choice === currentQuestion.answer;

    if (isCorrect) {
      // Tính sát thương (giả định gọi API hoặc tính local)
      const dmg = 20; 
      setMonsterHP(prev => Math.max(0, prev - dmg));
      setActionText(`Chính xác! Bạn gây ${dmg} sát thương!`);
      
      if (monsterHP - dmg <= 0) {
        setFinished('victory');
      }
    } else {
      // Quái vật tấn công lại
      const dmg = battle.monster.attack || 10;
      setUserHP(prev => Math.max(0, prev - dmg));
      setActionText(`Sai rồi! Quái vật phản công gây ${dmg} sát thương!`);
      
      if (userHP - dmg <= 0) {
        setFinished('defeat');
      }
    }

    // Chuyển câu hỏi sau 1.5s
    setTimeout(() => {
      setActionText('');
      if (currentIdx + 1 < quiz.length) {
        setCurrentIdx(prev => prev + 1);
      } else {
        setFinished('victory'); // Hết câu hỏi mà chưa chết thì thắng
      }
    }, 1500);
  };

  if (loading) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white font-black animate-pulse">ĐANG KHỞI TẠO CHIẾN TRƯỜNG...</div>;

  const currentQ = quiz[currentIdx];

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-slate-100 flex flex-col">
      <div className="mx-auto max-w-5xl w-full flex-1 flex flex-col">
        
        {/* Battle Scene */}
        <div className="grid grid-cols-2 gap-10 py-12 flex-1 items-center relative">
          
          {/* User Hero */}
          <div className="flex flex-col items-center gap-6">
            <div className="relative">
              <motion.div 
                animate={actionText.includes('Bạn gây') ? { x: [0, 50, 0] } : {}}
                className="h-48 w-48 rounded-3xl bg-blue-600/20 border-4 border-blue-500 shadow-2xl shadow-blue-500/20 flex items-center justify-center text-8xl"
              >
                🧙‍♂️
              </motion.div>
              <div className="absolute -top-4 -left-4 bg-blue-500 px-4 py-1 rounded-full font-black text-sm uppercase">Cấp 12</div>
            </div>
            <div className="w-full max-w-xs">
              <div className="flex justify-between text-xs font-black uppercase mb-2">
                <span>{battle.user.name}</span>
                <span className="text-blue-400">{userHP} / {battle.user.maxHP} HP</span>
              </div>
              <div className="h-4 w-full bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                <motion.div 
                  initial={{ width: '100%' }}
                  animate={{ width: `${(userHP / battle.user.maxHP) * 100}%` }}
                  className="h-full bg-blue-500" 
                />
              </div>
            </div>
          </div>

          {/* VS Divider */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
             <div className="h-16 w-16 bg-rose-600 rounded-full flex items-center justify-center font-black italic text-2xl shadow-2xl shadow-rose-600/50">VS</div>
          </div>

          {/* Monster */}
          <div className="flex flex-col items-center gap-6">
            <div className="relative">
              <motion.div 
                animate={actionText.includes('Quái vật phản công') ? { x: [0, -50, 0] } : {}}
                className="h-48 w-48 rounded-3xl bg-rose-600/20 border-4 border-rose-500 shadow-2xl shadow-rose-500/20 flex items-center justify-center text-8xl"
              >
                👹
              </motion.div>
            </div>
            <div className="w-full max-w-xs">
              <div className="flex justify-between text-xs font-black uppercase mb-2">
                <span className="text-rose-400">{monsterHP} / {battle.monster.maxHP} HP</span>
                <span>{battle.monster.name}</span>
              </div>
              <div className="h-4 w-full bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                <motion.div 
                  initial={{ width: '100%' }}
                  animate={{ width: `${(monsterHP / battle.monster.maxHP) * 100}%` }}
                  className="h-full bg-rose-500" 
                />
              </div>
            </div>
          </div>
        </div>

        {/* Quiz Section */}
        <div className="bg-slate-900/80 border border-slate-700 rounded-t-[3rem] p-10 shadow-2xl shadow-black/50">
          <AnimatePresence mode="wait">
            {actionText ? (
              <motion.div
                key="action"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`text-center py-10 text-2xl font-black uppercase tracking-widest ${actionText.includes('Bạn gây') ? 'text-emerald-400' : 'text-rose-500'}`}
              >
                {actionText}
              </motion.div>
            ) : (
              <motion.div
                key="quiz"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-8"
              >
                <div className="text-center">
                  <p className="text-slate-500 uppercase tracking-widest text-xs mb-4">Câu hỏi {currentIdx + 1} / {quiz.length}</p>
                  <h2 className="text-3xl font-bold text-white leading-relaxed">{currentQ.prompt}</h2>
                  {currentQ.pinyin && <p className="mt-2 text-xl text-emerald-400">[{currentQ.pinyin}]</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {currentQ.choices.map((choice, i) => (
                    <button
                      key={i}
                      onClick={() => handleAnswer(choice)}
                      className="bg-slate-800 hover:bg-slate-700 border border-slate-700 p-6 rounded-2xl text-lg font-semibold transition-all hover:-translate-y-1 active:scale-95"
                    >
                      {choice}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Result Modal */}
      <AnimatePresence>
        {finished && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-6"
          >
            <div className="bg-slate-900 border border-slate-700 p-10 rounded-[3rem] max-w-md w-full text-center shadow-2xl">
              <div className="text-8xl mb-6">{finished === 'victory' ? '🏆' : '💀'}</div>
              <h2 className="text-4xl font-black text-white mb-4">{finished === 'victory' ? 'CHIẾN THẮNG!' : 'THẤT BẠI...'}</h2>
              <p className="text-slate-400 mb-10">Bạn đã nhận được 50 XP và 20 Vàng từ trận đấu này.</p>
              <button 
                onClick={() => navigate('/')}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 py-5 rounded-2xl font-black uppercase tracking-widest transition-all shadow-lg shadow-emerald-500/20"
              >
                Tiếp tục hành trình
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default CombatArena;
