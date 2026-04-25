const itemModel = require('../models/itemModel');
const gameService = require('../services/gameService');

/**
 * Chức năng: Lấy danh sách các item có sẵn trong shop
 * Input: req - Request object, res - Response object
 * Output: res.json - Danh sách items hoặc lỗi
 */
async function getShopItems(req, res) {
  try {
    const items = await itemModel.getAll();
    res.json({ success: true, data: items });
  } catch (error) {
    console.error('Error fetching shop items:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch shop items' });
  }
}

/**
 * Chức năng: Mua item cho user, trừ coins và thêm vào inventory
 * Input: req.body - { userId: string, itemId: string }, res - Response object
 * Output: res.json - Kết quả mua item hoặc lỗi
 */
async function buyItem(req, res) {
  const { itemId } = req.body;
  const uid = req.user?.uid;

  if (!uid || !itemId) {
    return res.status(400).json({ success: false, error: 'itemId is required and user must be authenticated' });
  }

  try {
    const item = await itemModel.getById(itemId);
    if (!item) {
      return res.status(404).json({ success: false, error: 'Item not found' });
    }

    const price = item.price || 100;
    const result = await gameService.buyItem(uid, itemId, price);

    if (result.success) {
      res.json({ success: true, message: 'Item purchased successfully', data: result.data });
    } else {
      res.status(400).json({ success: false, error: result.error });
    }
  } catch (error) {
    console.error('Error buying item:', error);
    res.status(500).json({ success: false, error: 'Failed to buy item' });
  }
}

/**
 * Chức năng: Rèn trang bị (nâng cấp item cũ lên item mới)
 * Input: req.body - { baseItemId: string, targetItemId: string }, res - Response object
 * Output: res.json - Kết quả rèn đồ hoặc lỗi
 */
async function forgeItem(req, res) {
  const { baseItemId, targetItemId } = req.body;
  const uid = req.user?.uid;

  if (!uid || !baseItemId || !targetItemId) {
    return res.status(400).json({ success: false, error: 'baseItemId and targetItemId are required' });
  }

  try {
    const baseItem = await itemModel.getById(baseItemId);
    const targetItem = await itemModel.getById(targetItemId);

    if (!baseItem || !targetItem) {
      return res.status(404).json({ success: false, error: 'Item not found' });
    }

    // Giả định rèn đồ tốn một lượng coin nhất định (ví dụ 50% giá item mục tiêu)
    const forgeCost = Math.floor((targetItem.price || 100) * 0.5);
    
    const result = await gameService.forgeItem(uid, baseItemId, targetItemId, forgeCost);

    if (result.success) {
      res.json({ success: true, message: 'Item forged successfully', data: result.data });
    } else {
      res.status(400).json({ success: false, error: result.error });
    }
  } catch (error) {
    console.error('Error forging item:', error);
    res.status(500).json({ success: false, error: 'Failed to forge item' });
  }
}

module.exports = {
  getShopItems,
  buyItem,
  forgeItem
};