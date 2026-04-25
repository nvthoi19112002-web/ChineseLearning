import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getAssetUrl } from '../config/assetConfig';

/**
 * Chức năng: Component Tiệm Rèn Trang Bị
 * Input: Không có
 * Output: JSX giao diện rèn đồ
 */
function ForgeScreen() {
  const { user, authFetch } = useAuth();
  const navigate = useNavigate();
  const [inventory, setInventory] = useState({});
  const [allItems, setAllItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [forging, setForging] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [userData, setUserData] = useState({ coins: 0 });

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
      setInventory(userJson.inventory || {});
      setAllItems(itemsJson.data || []);
    } catch (error) {
      console.error('Error fetching forge data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleForge = async (baseItemId, targetItemId) => {
    setForging(true);
    setMessage({ text: '', type: '' });

    try {
      const response = await authFetch('/api/shop/forge', {
        method: 'POST',
        body: JSON.stringify({ baseItemId, targetItemId })
      });

      const result = await response.json();

      if (result.success) {
        setMessage({ text: 'Rèn trang bị thành công!', type: 'success' });
        // Cập nhật lại data local
        setUserData(prev => ({ ...prev, coins: result.data.coins }));
        setInventory(result.data.inventory);
        
        // Hiệu ứng "đập búa" giả lập qua state
        setForgingEffect(true);
        setTimeout(() => setForgingEffect(false), 1000);
      } else {
        setMessage({ text: result.error || 'Rèn trang bị thất bại.', type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'Lỗi kết nối máy chủ.', type: 'error' });
    } finally {
      setForging(false);
    }
  };

  const [forgingEffect, setForgingEffect] = useState(false);

  if (loading) return <div className="p-10 text-center text-white">Đang tải tiệm rèn...</div>;

  // Lọc ra các item có thể rèn (ví dụ: có base_item_id)
  const forgeableItems = allItems.filter(item => item.base_item_id);

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-slate-100">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black text-white">TIỆM RÈN TRANG BỊ</h1>
            <p className="text-slate-400">Nâng cấp vũ khí và giáp trụ của bạn</p>
          </div>
          <div className="text-right">
            <p className="text-sm uppercase text-slate-500">Vàng hiện có</p>
            <p className="text-2xl font-bold text-amber-400">{userData.coins} 🪙</p>
          </div>
        </header>

        <section className="grid gap-6 md:grid-cols-2">
          {forgeableItems.map(item => {
            const baseItem = allItems.find(i => i.id === item.base_item_id);
            const hasBaseItem = inventory[item.base_item_id] > 0;
            const forgeCost = Math.floor((item.price || 100) * 0.5);
            const canAfford = userData.coins >= forgeCost;

            return (
              <motion.div
                key={item.id}
                whileHover={{ scale: 1.02 }}
                animate={forgingEffect ? { rotate: [0, -10, 10, -10, 10, 0], scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 0.5 }}
                className="rounded-3xl border border-slate-800 bg-slate-900/50 p-6 shadow-xl"
              >
                <div className="mb-4 flex items-center gap-4">
                  <div className="h-16 w-16 rounded-2xl bg-slate-800 p-2">
                    <img 
                      src={getAssetUrl(item.image_url)} 
                      alt={item.name} 
                      className="h-full w-full object-contain"
                      onError={(e) => { e.target.src = 'https://via.placeholder.com/64?text=Item'; }}
                    />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{item.name}</h3>
                    <p className="text-sm text-slate-400">{item.rarity || 'Thường'}</p>
                  </div>
                </div>

                <div className="mb-6 space-y-2 rounded-2xl bg-slate-950/50 p-4 text-sm">
                  <p className="text-slate-500 uppercase text-xs">Yêu cầu rèn</p>
                  <div className="flex justify-between">
                    <span className={hasBaseItem ? 'text-emerald-400' : 'text-rose-400'}>
                      {baseItem?.name || 'Vật phẩm gốc'} x1
                    </span>
                    <span>{inventory[item.base_item_id] || 0}/1</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={canAfford ? 'text-amber-400' : 'text-rose-400'}>
                      Vàng: {forgeCost}
                    </span>
                    <span>{userData.coins}/{forgeCost}</span>
                  </div>
                </div>

                <button
                  disabled={!hasBaseItem || !canAfford || forging}
                  onClick={() => handleForge(item.base_item_id, item.id)}
                  className={`w-full rounded-2xl py-3 font-bold transition-all ${
                    hasBaseItem && canAfford && !forging
                      ? 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-900/20'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {forging ? 'ĐANG RÈN...' : 'RÈN TRANG BỊ'}
                </button>
              </motion.div>
            );
          })}
        </section>

        <AnimatePresence>
          {message.text && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`fixed bottom-10 left-1/2 -translate-x-1/2 rounded-full px-8 py-3 font-bold shadow-2xl ${
                message.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
              }`}
            >
              {message.text}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-12 text-center">
          <button
            onClick={() => navigate('/')}
            className="text-slate-400 hover:text-white transition-colors"
          >
            ← Quay lại Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

export default ForgeScreen;
