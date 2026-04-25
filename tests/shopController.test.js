const shopController = require('../src/controllers/shopController');

// Mock Firebase services
jest.mock('../src/services/firebaseService', () => ({
  db: {
    ref: jest.fn(() => ({
      once: jest.fn(),
      push: jest.fn(),
      set: jest.fn(),
      child: jest.fn(() => ({
        once: jest.fn(),
        transaction: jest.fn(),
        set: jest.fn()
      }))
    }))
  }
}));

jest.mock('../src/models/itemModel', () => ({
  getAll: jest.fn(),
  getById: jest.fn()
}));

jest.mock('../src/services/gameService', () => ({
  buyItem: jest.fn()
}));

const itemModel = require('../src/models/itemModel');
const gameService = require('../src/services/gameService');

describe('shopController', () => {
  let req, res;

  beforeEach(() => {
    req = { body: {} };
    res = {
      json: jest.fn(),
      status: jest.fn(() => res)
    };
    jest.clearAllMocks();
  });

  describe('getShopItems', () => {
    /**
     * Chức năng: Test lấy danh sách items thành công
     * Input: Không có
     * Output: Trả về danh sách items
     */
    test('should return shop items successfully', async () => {
      const mockItems = [{ id: '1', name: 'Sword' }];
      itemModel.getAll.mockResolvedValue(mockItems);

      await shopController.getShopItems(req, res);

      expect(itemModel.getAll).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({ success: true, data: mockItems });
    });

    /**
     * Chức năng: Test lỗi khi lấy items
     * Input: Không có
     * Output: Trả về lỗi 500
     */
    test('should handle error when fetching items', async () => {
      itemModel.getAll.mockRejectedValue(new Error('DB error'));

      await shopController.getShopItems(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ success: false, error: 'Failed to fetch shop items' });
    });
  });

  describe('buyItem', () => {
    /**
     * Chức năng: Test mua item thành công
     * Input: userId và itemId hợp lệ
     * Output: Trả về kết quả mua thành công
     */
    test('should buy item successfully', async () => {
      req.body = { userId: 'user1', itemId: 'item1' };
      const mockItem = { id: 'item1', name: 'Sword', price: 100 };
      const mockResult = { success: true, data: { coins: 50, inventory: { item1: 1 } } };

      itemModel.getById.mockResolvedValue(mockItem);
      gameService.buyItem.mockResolvedValue(mockResult);

      await shopController.buyItem(req, res);

      expect(itemModel.getById).toHaveBeenCalledWith('item1');
      expect(gameService.buyItem).toHaveBeenCalledWith('user1', 'item1', 100);
      expect(res.json).toHaveBeenCalledWith({ success: true, message: 'Item purchased successfully', data: mockResult.data });
    });

    /**
     * Chức năng: Test thiếu userId hoặc itemId
     * Input: Thiếu tham số
     * Output: Trả về lỗi 400
     */
    test('should return error for missing userId or itemId', async () => {
      req.body = { userId: 'user1' }; // missing itemId

      await shopController.buyItem(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ success: false, error: 'userId and itemId are required' });
    });

    /**
     * Chức năng: Test item không tồn tại
     * Input: itemId không hợp lệ
     * Output: Trả về lỗi 404
     */
    test('should return error if item not found', async () => {
      req.body = { userId: 'user1', itemId: 'invalid' };
      itemModel.getById.mockResolvedValue(null);

      await shopController.buyItem(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ success: false, error: 'Item not found' });
    });

    /**
     * Chức năng: Test lỗi khi mua item
     * Input: userId và itemId hợp lệ nhưng có lỗi
     * Output: Trả về lỗi 400 hoặc 500
     */
    test('should handle buy item failure', async () => {
      req.body = { userId: 'user1', itemId: 'item1' };
      const mockItem = { id: 'item1', name: 'Sword', price: 100 };
      const mockResult = { success: false, error: 'Insufficient coins' };

      itemModel.getById.mockResolvedValue(mockItem);
      gameService.buyItem.mockResolvedValue(mockResult);

      await shopController.buyItem(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ success: false, error: 'Insufficient coins' });
    });

    /**
     * Chức năng: Test lỗi database
     * Input: userId và itemId hợp lệ
     * Output: Trả về lỗi 500
     */
    test('should handle database error', async () => {
      req.body = { userId: 'user1', itemId: 'item1' };
      itemModel.getById.mockRejectedValue(new Error('DB error'));

      await shopController.buyItem(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ success: false, error: 'Failed to buy item' });
    });
  });
});