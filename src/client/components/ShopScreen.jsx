import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getAssetUrl } from '../config/assetConfig';

/**
 * Chức năng: Component Kho Báu Huyền Thoại (Shop)
 * Input: Không có
 * Output: JSX giao diện cửa hàng vật phẩm
 */
function ShopScreen() {
  const { user, authFetch } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [userData, setUserData] = useState({ coins: 0 });
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [userRes, itemsRes] = await Promise.all([
        authFetch(`/api/users/${user?.uid}`),
        authFetch('/api/shop/items')
      ]);

      const userJson = await userRes.json();
      const itemsJson = await itemsRes.json();

      setUserData(userJson);
      // Chuyển đổi object items sang array nếu cần
      const itemsData = itemsJson.data;
      const itemsList = Object.entries(itemsData).map(([id, item]) => ({
        id,
        ...item
      }));
      setItems(itemsList);
    } catch (error) {
      console.error('Error fetching shop data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBuy = async (itemId, price) => {
    if (userData.coins < price) {
      setMessage({ text: 'Bạn không đủ vàng!', type: 'error' });
      return;
    }

    setBuying(true);
    setMessage({ text: '', type: '' });

    try {
      const response = await authFetch('/api/shop/buy', {
        method: 'POST',
        body: JSON.stringify({ itemId })
      });

      const result = await response.json();

      if (result.success) {
        setMessage({ text: 'Mua vật phẩm thành công!', type: 'success' });
        setUserData(prev => ({ 
          ...prev, 
          coins: result.data.coins,
          inventory: result.data.inventory 
        }));
      } else {
        setMessage({ text: result.error || 'Mua vật phẩm thất bại.', type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'Lỗi kết nối máy chủ.', type: 'error' });
    } finally {
      setBuying(false);
      setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
      <div className="text-xl font-bold animate-pulse">Đang mở rương báu...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-slate-100">
      <div className="mx-auto max-w-6xl">
        <header className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-black text-white tracking-tight">KHO BÁU HUYỀN THOẠI</h1>
            <p className="mt-2 text-slate-400">Sở hữu những trang bị quý hiếm để gia tăng sức mạnh</p>
          </div>
          <div className="flex items-center gap-4 rounded-3xl bg-slate-900/80 p-4 border border-slate-800 shadow-xl">
            <div className="text-right">
              <p className="text-xs uppercase tracking-widest text-slate-500">Vàng hiện có</p>
              <p className="text-2xl font-black text-amber-400">{userData.coins} 🪙</p>
            </div>
          </div>
        </header>

        <section className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <motion.div
              key={item.id}
              whileHover={{ y: -8 }}
              className="group relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/40 p-6 transition-all duration-300 hover:border-amber-500/50 hover:bg-slate-800/60"
            >
              <div className="absolute -right-4 -top-4 text-9xl opacity-5 transition-transform duration-500 group-hover:scale-110 group-hover:opacity-10">
                💎
              </div>
              
              <div className="mb-6 flex justify-center">
                <div className="relative h-32 w-32 rounded-full bg-slate-950/50 p-4 shadow-inner ring-1 ring-slate-800">
                  <img
                    src={getAssetUrl(item.image_url)}
                    alt={item.name}
                    className="h-full w-full object-contain"
                    onError={(e) => { e.target.src = 'https://via.placeholder.com/128?text=Item'; }}
                  />
                </div>
              </div>

              <div className="text-center">
                <span className={`inline-block rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-widest ${
                  item.rarity === 'legendary' ? 'bg-amber-500 text-slate-950' :
                  item.rarity === 'rare' ? 'bg-purple-500 text-white' : 'bg-slate-700 text-slate-300'
                }`}>
                  {item.rarity || 'Thường'}
                </span>
                <h3 className="mt-3 text-xl font-bold text-white">{item.name}</h3>
                
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {item.stats && Object.entries(item.stats).map(([stat, value]) => (
                    <div key={stat} className="rounded-lg bg-slate-950/50 px-3 py-1 text-xs text-slate-400 border border-slate-800">
                      <span className="font-bold text-emerald-400">+{value}</span> {stat.replace('_', ' ').toUpperCase()}
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex items-center justify-between gap-4">
                  <div className="text-left">
                    <p className="text-[10px] uppercase tracking-widest text-slate-500">Giá bán</p>
                    <p className="text-xl font-black text-amber-400">{item.price} 🪙</p>
                  </div>
                  <button
                    disabled={buying || userData.coins < item.price}
                    onClick={() => handleBuy(item.id, item.price)}
                    className={`rounded-2xl px-6 py-3 font-bold transition-all ${
                      userData.coins >= item.price && !buying
                        ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-lg shadow-amber-900/20'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {buying ? 'ĐANG MUA...' : 'MUA NGAY'}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </section>

        <AnimatePresence>
          {message.text && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`fixed bottom-10 left-1/2 -translate-x-1/2 rounded-full px-8 py-3 font-bold shadow-2xl z-50 ${
                message.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
              }`}
            >
              {message.text}
            </motion.div>
          )}
        </AnimatePresence>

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

export default ShopScreen;
