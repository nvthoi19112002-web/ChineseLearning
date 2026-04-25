const { db } = require('../services/firebaseService');

const itemsRef = db.ref('items');

/**
 * Chức năng: Lấy tất cả items
 * Input: Không có
 * Output: Object chứa tất cả items
 */
exports.getAll = async () => {
  const snapshot = await itemsRef.once('value');
  return snapshot.val() || {};
};

/**
 * Chức năng: Lấy item theo ID
 * Input: itemId - string
 * Output: Item object hoặc null
 */
exports.getById = async (itemId) => {
  const snapshot = await itemsRef.child(itemId).once('value');
  return snapshot.val();
};

/**
 * Chức năng: Tạo item mới
 * Input: item - object với name, type, rarity, price, stats, image_url
 * Output: Object với id và dữ liệu item
 */
exports.create = async (item) => {
  const newRef = itemsRef.push();
  const record = {
    name: item.name,
    type: item.type || 'weapon',
    rarity: item.rarity || 'common',
    price: item.price || 100,
    stats: item.stats || { xp_bonus: 0, hp_bonus: 0 },
    image_url: item.image_url || '',
    createdAt: item.createdAt || Date.now(),
  };

  await newRef.set(record);
  return { id: newRef.key, ...record };
};
