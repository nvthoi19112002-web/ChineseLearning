const itemModel = require('../src/models/itemModel');

// Mock Firebase
jest.mock('../src/services/firebaseService', () => ({
  db: {
    ref: jest.fn(() => ({
      once: jest.fn(),
      push: jest.fn(() => ({
        set: jest.fn(),
        key: 'newItemId'
      })),
      child: jest.fn(() => ({
        once: jest.fn()
      }))
    }))
  }
}));

const firebaseService = require('../src/services/firebaseService');

describe('itemModel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    /**
     * Chức năng: Test lấy tất cả items
     * Input: Không có
     * Output: Trả về object chứa items
     */
    test('should return all items', async () => {
      const mockItems = { item1: { name: 'Sword' }, item2: { name: 'Shield' } };
      firebaseService.db.ref.mockReturnValue({
        once: jest.fn().mockResolvedValue({
          val: () => mockItems,
          forEach: (callback) => {
            Object.keys(mockItems).forEach(key => {
              callback({ key, val: () => mockItems[key] });
            });
          }
        })
      });

      const result = await itemModel.getAll();

      expect(result).toEqual([
        { id: 'item1', name: 'Sword' },
        { id: 'item2', name: 'Shield' }
      ]);
    });

    /**
     * Chức năng: Test lỗi khi lấy items
     * Input: Không có
     * Output: Throw error
     */
    test('should throw error on database failure', async () => {
      firebaseService.db.ref.mockReturnValue({
        once: jest.fn().mockRejectedValue(new Error('DB error'))
      });

      await expect(itemModel.getAll()).rejects.toThrow('DB error');
    });
  });

  describe('getById', () => {
    /**
     * Chức năng: Test lấy item theo ID
     * Input: id hợp lệ
     * Output: Trả về item object
     */
    test('should return item by id', async () => {
      const mockItem = { name: 'Sword', type: 'weapon' };
      firebaseService.db.ref.mockReturnValue({
        child: jest.fn(() => ({
          once: jest.fn().mockResolvedValue({
            val: () => mockItem,
            exists: () => true
          })
        }))
      });

      const result = await itemModel.getById('item1');

      expect(result).toEqual({ id: 'item1', name: 'Sword', type: 'weapon' });
    });

    /**
     * Chức năng: Test item không tồn tại
     * Input: id không hợp lệ
     * Output: Trả về null
     */
    test('should return null if item does not exist', async () => {
      firebaseService.db.ref.mockReturnValue({
        child: jest.fn(() => ({
          once: jest.fn().mockResolvedValue({
            val: () => null,
            exists: () => false
          })
        }))
      });

      const result = await itemModel.getById('invalid');

      expect(result).toBeNull();
    });

    /**
     * Chức năng: Test lỗi database
     * Input: id
     * Output: Throw error
     */
    test('should throw error on database failure', async () => {
      firebaseService.db.ref.mockReturnValue({
        child: jest.fn(() => ({
          once: jest.fn().mockRejectedValue(new Error('DB error'))
        }))
      });

      await expect(itemModel.getById('item1')).rejects.toThrow('DB error');
    });
  });

  describe('create', () => {
    /**
     * Chức năng: Test tạo item mới
     * Input: item data
     * Output: Trả về object với id và data
     */
    test('should create new item', async () => {
      const itemData = { name: 'Sword', type: 'weapon', price: 100 };
      const mockPush = {
        set: jest.fn().mockResolvedValue(),
        key: 'newItemId'
      };
      firebaseService.db.ref.mockReturnValue({
        push: jest.fn(() => mockPush)
      });

      const result = await itemModel.create(itemData);

      expect(mockPush.set).toHaveBeenCalledWith({
        name: 'Sword',
        type: 'weapon',
        rarity: 'common',
        price: 100,
        stats: { xp_bonus: 0, hp_bonus: 0 },
        image_url: '',
        createdAt: expect.any(Number)
      });
      expect(result).toEqual({
        id: 'newItemId',
        name: 'Sword',
        type: 'weapon',
        rarity: 'common',
        price: 100,
        stats: { xp_bonus: 0, hp_bonus: 0 },
        image_url: '',
        createdAt: expect.any(Number)
      });
    });

    /**
     * Chức năng: Test tạo item với data thiếu
     * Input: item data thiếu fields
     * Output: Sử dụng defaults
     */
    test('should use defaults for missing fields', async () => {
      const itemData = { name: 'Sword' };
      const mockPush = {
        set: jest.fn().mockResolvedValue(),
        key: 'newItemId'
      };
      firebaseService.db.ref.mockReturnValue({
        push: jest.fn(() => mockPush)
      });

      await itemModel.create(itemData);

      expect(mockPush.set).toHaveBeenCalledWith({
        name: 'Sword',
        type: 'weapon',
        rarity: 'common',
        price: 100,
        stats: { xp_bonus: 0, hp_bonus: 0 },
        image_url: '',
        createdAt: expect.any(Number)
      });
    });

    /**
     * Chức năng: Test lỗi khi tạo item
     * Input: item data
     * Output: Throw error
     */
    test('should throw error on database failure', async () => {
      const itemData = { name: 'Sword' };
      firebaseService.db.ref.mockReturnValue({
        push: jest.fn(() => ({
          set: jest.fn().mockRejectedValue(new Error('DB error'))
        }))
      });

      await expect(itemModel.create(itemData)).rejects.toThrow('DB error');
    });
  });
});