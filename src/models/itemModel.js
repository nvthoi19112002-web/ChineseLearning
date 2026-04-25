const { db } = require('../services/firebaseService');

const itemsColl = db.collection('items');

/**
 * Chức năng: Lấy tất cả items
 * Input: Không có
 * Output: Object chứa tất cả items
 */
exports.getAll = async () => {
  const snapshot = await itemsColl.get();
  const data = {};
  snapshot.forEach(doc => {
    data[doc.id] = doc.data();
  });
  return data;
};

/**
 * Chức năng: Lấy item theo ID
 * Input: itemId - string
 * Output: Item object hoặc null
 */
exports.getById = async (itemId) => {
  const doc = await itemsColl.doc(itemId).get();
  return doc.exists ? doc.data() : null;
};

/**
 * Chức năng: Tạo item mới
 * Input: item - object với name, type, rarity, price, stats, image_url
 * Output: Object với id và dữ liệu item
 */
exports.create = async (item) => {
  const docRef = itemsColl.doc();
  const record = {
    name: item.name,
    type: item.type || 'weapon',
    rarity: item.rarity || 'common',
    price: item.price || 100,
    stats: item.stats || { xp_bonus: 0, hp_bonus: 0 },
    image_url: item.image_url || '',
    createdAt: item.createdAt || Date.now(),
  };

  await docRef.set(record);
  return { id: docRef.id, ...record };
};
