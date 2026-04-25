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

describe('gameService - Multi-Language', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('generateQuiz', () => {
    /**
     * Chức năng: Test lọc nội dung theo ngôn ngữ (lang) và level
     * Input: User đang học tiếng Nhật (ja) level 1
     * Output: Chỉ trả về content ja level 1
     */
    test('should filter content by lang and level', async () => {
      const mockUser = { currentLearningLang: 'ja', levels: { ja: 1, zh: 1 } };
      const mockContent = {
        'c1': { id: 'c1', term: 'HSK1', lang: 'zh', level: 1, type: 'vocab', content_data: {} },
        'c2': { id: 'c2', term: 'N5_1', lang: 'ja', level: 1, type: 'vocab', content_data: {} },
        'c3': { id: 'c3', term: 'N4_1', lang: 'ja', level: 2, type: 'vocab', content_data: {} }
      };

      firebaseService.db.ref.mockReturnValue({
        once: jest.fn().mockImplementation((path) => {
          // Lần đầu lấy user, lần sau lấy content
          if (firebaseService.db.ref.mock.calls.length === 1) {
            return Promise.resolve({ val: () => mockUser });
          }
          return Promise.resolve({ val: () => mockContent });
        }),
        child: jest.fn().mockReturnThis()
      });

      const questions = await gameService.generateQuiz('user1', 'ja', 'medium');

      expect(questions.every(q => q.term === 'N5_1')).toBe(true);
      expect(questions.length).toBe(1);
    });
  });
});
