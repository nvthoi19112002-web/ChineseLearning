const { db } = require('../services/firebaseService');

const usersColl = db.collection('users');

exports.getById = async (uid) => {
  const doc = await usersColl.doc(uid).get();
  return doc.exists ? doc.data() : null;
};

exports.createOrUpdate = async (uid, payload) => {
  const record = {
    // RPG Stats & Progress
    learningProgress: payload.learningProgress || {
      zh: { level: Number(payload.levels?.zh || payload.hskLevel || 1), xp: Number(payload.xp || 0) },
      ja: { level: Number(payload.levels?.ja || 1), xp: 0 }
    },
    activeLang: payload.activeLang || payload.currentLearningLang || 'zh',
    
    // RPG Inventory
    inventory: payload.inventory || {
      characters: [], // { id, level, equipSlot: 'main' | null }
      items: []       // { id, type, stats, equipped: boolean }
    },
    equipped: payload.equipped || {
      characterId: null,
      weaponId: null,
      armorId: null
    },
    
    coins: Number(payload.coins || 0),
    lastActiveAt: payload.lastActiveAt || Date.now(),
    
    // Legacy support (optional, can be phased out)
    xp: Number(payload.xp || 0),
    level: Number(payload.level || 1),
    hskLevel: Number(payload.hskLevel || 1),
    currentLearningLang: payload.activeLang || payload.currentLearningLang || 'zh',
    levels: payload.levels || { zh: 1, ja: 1 }
  };

  await usersColl.doc(uid).set(record, { merge: true });
  return { uid, ...record };
};
