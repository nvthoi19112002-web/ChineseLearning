const gameService = require('../src/services/gameService');

// Mock Firebase
jest.mock('../src/services/firebaseService', () => ({
  db: {
    ref: jest.fn(() => ({
      update: jest.fn(),
      child: jest.fn(() => ({
        once: jest.fn(),
        transaction: jest.fn()
      }))
    }))
  }
}));

const firebaseService = require('../src/services/firebaseService');

describe('gameService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('buyItem', () => {
    /**
     * Chức năng: Test mua item thành công
     * Input: uid, itemId, price hợp lệ, user có đủ coins
     * Output: Trả về success với data cập nhật
     */
    test('should buy item successfully when user has enough coins', async () => {
      const mockUser = { coins: 200, inventory: {} };
      firebaseService.db.ref.mockReturnValue({
        update: jest.fn().mockResolvedValue(),
        child: jest.fn(() => ({
          once: jest.fn().mockResolvedValue({ val: () => mockUser })
        }))
      });

      const result = await gameService.buyItem('user1', 'item1', 100);

      expect(result.success).toBe(true);
      expect(result.data.coins).toBe(100);
      expect(result.data.inventory.item1).toBe(1);
      expect(firebaseService.db.ref).toHaveBeenCalledWith().update({
        'users/user1/coins': 100,
        'users/user1/inventory/item1': 1,
        'users/user1/lastActiveAt': expect.any(Number)
      });
    });

    /**
     * Chức năng: Test mua item khi user có item trong inventory
     * Input: uid, itemId, price, user đã có item
     * Output: Tăng số lượng item
     */
    test('should increment existing item in inventory', async () => {
      const mockUser = { coins: 200, inventory: { item1: 2 } };
      firebaseService.db.ref.mockReturnValue({
        update: jest.fn().mockResolvedValue(),
        child: jest.fn(() => ({
          once: jest.fn().mockResolvedValue({ val: () => mockUser })
        }))
      });

      const result = await gameService.buyItem('user1', 'item1', 100);

      expect(result.success).toBe(true);
      expect(result.data.inventory.item1).toBe(3);
    });

    /**
     * Chức năng: Test mua item khi không đủ coins
     * Input: uid, itemId, price cao hơn coins
     * Output: Trả về error insufficient coins
     */
    test('should return error when insufficient coins', async () => {
      const mockUser = { coins: 50 };
      firebaseService.db.ref.mockReturnValue({
        child: jest.fn(() => ({
          once: jest.fn().mockResolvedValue({ val: () => mockUser })
        }))
      });

      const result = await gameService.buyItem('user1', 'item1', 100);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Insufficient coins');
    });

    /**
     * Chức năng: Test lỗi database
     * Input: uid, itemId, price
     * Output: Trả về error failed to buy item
     */
    test('should handle database error', async () => {
      firebaseService.db.ref.mockReturnValue({
        child: jest.fn(() => ({
          once: jest.fn().mockRejectedValue(new Error('DB error'))
        }))
      });

      const result = await gameService.buyItem('user1', 'item1', 100);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Failed to buy item');
    });

    /**
     * Chức năng: Test mua item cho user mới (không có inventory)
     * Input: uid mới, itemId, price
     * Output: Tạo inventory mới
     */
    test('should handle new user without inventory', async () => {
      const mockUser = { coins: 200 };
      firebaseService.db.ref.mockReturnValue({
        update: jest.fn().mockResolvedValue(),
        child: jest.fn(() => ({
          once: jest.fn().mockResolvedValue({ val: () => mockUser })
        }))
      });

      const result = await gameService.buyItem('user1', 'item1', 100);

      expect(result.success).toBe(true);
      expect(result.data.inventory.item1).toBe(1);
    });
  });

  describe('generateQuiz', () => {
    /**
     * Chức năng: Test tạo quiz với difficulty medium
     * Input: userUid, difficulty = 'medium'
     * Output: Array các câu hỏi với format đúng
     */
    test('should generate quiz questions for medium difficulty', async () => {
      const mockContent = {
        'content1': {
          type: 'vocab',
          term: '你好',
          pinyin: 'nǐ hǎo',
          meaning: 'hello',
          content_data: { meaning: 'hello' }
        },
        'content2': {
          type: 'hanzi',
          term: '好',
          meaning: 'good',
          content_data: { meaning: 'good' }
        }
      };

      firebaseService.db.ref.mockReturnValue({
        once: jest.fn().mockResolvedValue({ val: () => mockContent })
      });

      const questions = await gameService.generateQuiz('user1', 'medium');

      expect(questions).toHaveLength(2);
      expect(questions[0]).toHaveProperty('id');
      expect(questions[0]).toHaveProperty('type');
      expect(questions[0]).toHaveProperty('prompt');
      expect(questions[0]).toHaveProperty('choices');
      expect(questions[0]).toHaveProperty('answer');
      expect(questions[0].difficulty).toBe('medium');
    });

    /**
     * Chức năng: Test tạo quiz với difficulty easy (ít câu hơn)
     * Input: userUid, difficulty = 'easy'
     * Output: Array với 5 câu hỏi
     */
    test('should generate fewer questions for easy difficulty', async () => {
      const mockContent = {};
      for (let i = 1; i <= 10; i++) {
        mockContent[`content${i}`] = {
          type: 'vocab',
          term: `term${i}`,
          meaning: `meaning${i}`,
          content_data: { meaning: `meaning${i}` }
        };
      }

      firebaseService.db.ref.mockReturnValue({
        once: jest.fn().mockResolvedValue({ val: () => mockContent })
      });

      const questions = await gameService.generateQuiz('user1', 'easy');

      expect(questions).toHaveLength(5);
    });

    /**
     * Chức năng: Test tạo quiz với difficulty hard (nhiều câu hơn)
     * Input: userUid, difficulty = 'hard'
     * Output: Array với 10 câu hỏi
     */
    test('should generate more questions for hard difficulty', async () => {
      const mockContent = {};
      for (let i = 1; i <= 15; i++) {
        mockContent[`content${i}`] = {
          type: 'vocab',
          term: `term${i}`,
          meaning: `meaning${i}`,
          content_data: { meaning: `meaning${i}` }
        };
      }

      firebaseService.db.ref.mockReturnValue({
        once: jest.fn().mockResolvedValue({ val: () => mockContent })
      });

      const questions = await gameService.generateQuiz('user1', 'hard');

      expect(questions).toHaveLength(10);
    });

    /**
     * Chức năng: Test xử lý lỗi database
     * Input: userUid, difficulty
     * Output: Throw error
     */
    test('should handle database error', async () => {
      firebaseService.db.ref.mockReturnValue({
        once: jest.fn().mockRejectedValue(new Error('DB error'))
      });

      await expect(gameService.generateQuiz('user1', 'medium')).rejects.toThrow('DB error');
    });
  });
});