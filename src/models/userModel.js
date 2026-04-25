const { db } = require('../services/firebaseService');

const usersRef = db.ref('users');

exports.getById = async (uid) => {
  const snapshot = await usersRef.child(uid).once('value');
  return snapshot.val();
};

exports.createOrUpdate = async (uid, payload) => {
  const record = {
    xp: Number(payload.xp || 0),
    level: Number(payload.level || 1),
    coins: Number(payload.coins || 0),
    inventory: payload.inventory || {},
    completedLessons: payload.completedLessons || {},
    lastActiveAt: payload.lastActiveAt || Date.now(),
  };

  await usersRef.child(uid).update(record);
  return { uid, ...record };
};
