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

  describe('generateQuiz', () => {
    /**
     * Chức năng: Test lọc nội dung theo HSK level của user
     * Input: User HSK 1, Content có HSK 1 và HSK 2
     * Output: Chỉ trả về content HSK 1
     */
    test('should filter content by user hskLevel', async () => {
      const mockUser = { hskLevel: 1 };
      const mockContent = {
        'c1': { id: 'c1', term: 'HSK1', hskLevel: 1, type: 'vocab', content_data: {} },
        'c2': { id: 'c2', term: 'HSK2', hskLevel: 2, type: 'vocab', content_data: {} }
      };

      firebaseService.db.ref.mockReturnValue({
        once: jest.fn().mockImplementation((path) => {
          if (firebaseService.db.ref.mock.calls.length === 1) {
            return Promise.resolve({ val: () => mockUser });
          }
          return Promise.resolve({ val: () => mockContent });
        }),
        child: jest.fn().mockReturnThis()
      });

      const questions = await gameService.generateQuiz('user1', 'medium');

      expect(questions.every(q => q.term !== 'HSK2')).toBe(true);
      expect(questions.length).toBeGreaterThan(0);
    });
  });

  describe('forgeItem', () => {
    /**
     * Chức năng: Test rèn đồ thành công
     * Input: user có baseItem và đủ vàng
     * Output: success=true, trừ vàng, cập nhật inventory
     */
    test('should forge item successfully', async () => {
      const mockUser = { coins: 100, inventory: { 'sword_1': 1 } };
      firebaseService.db.ref.mockReturnValue({
        update: jest.fn().mockResolvedValue(),
        child: jest.fn().mockReturnThis(),
        once: jest.fn().mockResolvedValue({ val: () => mockUser })
      });

      const result = await gameService.forgeItem('user1', 'sword_1', 'sword_2', 50);

      expect(result.success).toBe(true);
      expect(result.data.coins).toBe(50);
      expect(result.data.inventory['sword_1']).toBe(0);
      expect(result.data.inventory['sword_2']).toBe(1);
    });
  });
});
