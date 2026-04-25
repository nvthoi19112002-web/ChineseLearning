import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getAssetUrl } from '../config/assetConfig';

/**
 * Chức năng: Quản lý Nhân vật và Vật phẩm (Inventory)
 * Hỗ trợ: Trang bị nhân vật, vũ khí, giáp
 */
function Inventory() {
  const { user, authFetch } = useAuth();
  const { currentLang } = useLanguage();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveLangTab] = useState('characters');

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const res = await authFetch(`/api/users/${user.uid}`);
      const data = await res.json();
      setUserData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEquip = async (type, id) => {
    const newEquipped = { ...userData.equipped };
    if (type === 'character') newEquipped.characterId = id;
    else if (type === 'weapon') newEquipped.weaponId = id;
    else if (type === 'armor') newEquipped.armorId = id;

    try {
      await authFetch(`/api/users/${user.uid}`, {
        method: 'POST',
        body: JSON.stringify({ equipped: newEquipped })
      });
      setUserData(prev => ({ ...prev, equipped: newEquipped }));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="p-10 text-white animate-pulse text-center">Đang kiểm kê kho đồ...</div>;

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-slate-100">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10 flex items-center justify-between">
          <h1 className="text-3xl font-black">HÀNH TRANG ANH HÙNG</h1>
          <div className="flex gap-2 bg-slate-900 p-1 rounded-2xl border border-slate-800">
             <button onClick={() => setActiveLangTab('characters')} className={`px-6 py-2 rounded-xl font-bold transition-all ${activeTab === 'characters' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}>NHÂN VẬT</button>
             <button onClick={() => setActiveLangTab('items')} className={`px-6 py-2 rounded-xl font-bold transition-all ${activeTab === 'items' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}>VẬT PHẨM</button>
          </div>
        </header>

        {activeTab === 'characters' ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {userData.inventory?.characters?.map(char => (
              <motion.div 
                key={char.id} whileHover={{ y: -5 }}
                className={`p-6 rounded-3xl border-2 transition-all ${userData.equipped?.characterId === char.id ? 'border-emerald-500 bg-emerald-500/10' : 'border-slate-800 bg-slate-900/40'}`}
              >
                <div className="h-40 bg-slate-800 rounded-2xl mb-4 flex items-center justify-center text-6xl">👤</div>
                <h3 className="text-xl font-bold mb-1">{char.name}</h3>
                <p className="text-slate-500 text-xs uppercase mb-6">Cấp độ {char.level}</p>
                <button 
                  onClick={() => handleEquip('character', char.id)}
                  disabled={userData.equipped?.characterId === char.id}
                  className={`w-full py-3 rounded-2xl font-black uppercase tracking-widest transition-all ${userData.equipped?.characterId === char.id ? 'bg-slate-800 text-slate-500' : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'}`}
                >
                  {userData.equipped?.characterId === char.id ? 'ĐANG DÙNG' : 'TRANG BỊ'}
                </button>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
             {userData.inventory?.items?.map(item => (
                <div key={item.id} className="bg-slate-900/40 border border-slate-800 p-4 rounded-3xl text-center">
                   <div className="h-20 bg-slate-800 rounded-2xl mb-3 flex items-center justify-center text-3xl">⚔️</div>
                   <p className="font-bold text-sm">{item.name}</p>
                   <div className="mt-2 text-[10px] text-emerald-400 font-black">+{item.stats?.attack_bonus || 0} CÔNG</div>
                </div>
             ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Inventory;
