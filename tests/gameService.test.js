const gameService = require('../src/services/gameService');

// Mock Firestore
const mockDoc = (data) => ({
  exists: !!data,
  data: () => data,
});

const mockGet = jest.fn();
const mockSet = jest.fn();
const mockUpdate = jest.fn();
const mockWhere = jest.fn();

jest.mock('../src/services/firebaseService', () => ({
  db: {
    collection: jest.fn(() => ({
      doc: jest.fn(() => ({
        get: mockGet,
        set: mockSet,
        update: mockUpdate,
      })),
      where: mockWhere,
    })),
    runTransaction: jest.fn(async (cb) => {
      const transaction = {
        get: jest.fn(),
        update: jest.fn(),
      };
      return await cb(transaction);
    }),
  },
}));

const firebaseService = require('../src/services/firebaseService');

describe('gameService - Firestore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('buyItem', () => {
    test('should buy item successfully when user has enough coins', async () => {
      const mockUser = { coins: 200, inventory: {} };
      const userDocRef = { id: 'user1' };
      
      firebaseService.db.runTransaction.mockImplementationOnce(async (cb) => {
        const transaction = {
          get: jest.fn().mockResolvedValue(mockDoc(mockUser)),
          update: jest.fn(),
        };
        const result = await cb(transaction);
        expect(transaction.update).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
          coins: 100,
          'inventory.item1': 1
        }));
        return result;
      });

      const result = await gameService.buyItem('user1', 'item1', 100);

      expect(result.success).toBe(true);
      expect(result.data.coins).toBe(100);
    });

    test('should return error when insufficient coins', async () => {
      const mockUser = { coins: 50 };
      
      firebaseService.db.runTransaction.mockImplementationOnce(async (cb) => {
        const transaction = {
          get: jest.fn().mockResolvedValue(mockDoc(mockUser)),
          update: jest.fn(),
        };
        return await cb(transaction);
      });

      const result = await gameService.buyItem('user1', 'item1', 100);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Insufficient coins');
    });
  });

  describe('generateQuiz', () => {
    test('should generate quiz questions for medium difficulty', async () => {
      const mockUser = { currentLearningLang: 'zh', levels: { zh: 1 } };
      const mockContent = [
        { id: 'c1', lang: 'zh', level: 1, type: 'vocab', term: 'T1', meaning: 'M1', content_data: {} },
        { id: 'c2', lang: 'zh', level: 1, type: 'vocab', term: 'T2', meaning: 'M2', content_data: {} }
      ];

      mockGet.mockResolvedValueOnce(mockDoc(mockUser));
      
      const mockSnapshot = {
        forEach: (cb) => mockContent.forEach(item => cb({ id: item.id, data: () => item })),
      };
      
      mockWhere.mockReturnValue({
        get: jest.fn().mockResolvedValue(mockSnapshot)
      });

      const questions = await gameService.generateQuiz('user1', 'zh', 'medium');
    });
      describe('calculateDamage', () => {
    test('should calculate damage based on level and equipment', () => {
      const mockUser = {
        activeLang: 'zh',
        learningProgress: { zh: { level: 5 } },
        inventory: {
          items: [{ id: 'w1', stats: { attack_bonus: 5 }, equipped: true }]
        }
      };
      
      const dmg = gameService.calculateDamage(mockUser, {});
      // Base (10) + Level (5*2=10) + Item (5) = 25
      expect(dmg).toBe(25);
    });
  });

  describe('summon', () => {
    test('should deduct coins and add character to inventory', async () => {
      const mockUser = { coins: 200, inventory: { characters: [], items: [] } };
      const mockReward = { id: 'char1', name: 'Warrior', type: 'character', rarity: 'rare' };
      
      firebaseService.db.runTransaction.mockImplementationOnce(async (cb) => {
        const transaction = {
          get: jest.fn().mockResolvedValue(mockDoc(mockUser)),
          update: jest.fn(),
        };
        return await cb(transaction);
      });

      // Mock gacha_pool fetch
      const mockPool = [{ id: 'char1', name: 'Warrior', type: 'character', rarity: 'rare', bannerId: 'standard' }];
      firebaseService.db.collection.mockReturnValueOnce({
        where: jest.fn().mockReturnThis(),
        get: jest.fn().mockResolvedValue({
          forEach: (cb) => mockPool.forEach(p => cb({ id: p.id, data: () => p }))
        })
      });

      const result = await gameService.summon('user1');
      expect(result.success).toBe(true);
      expect(result.coinsLeft).toBe(100);
    });
  });
});
  describe('getLeaderboard', () => {
    test('should fetch top users ordered by xp', async () => {
      const mockUsers = [
        { id: 'u1', displayName: 'User 1', xp: 1000, level: 2 },
        { id: 'u2', displayName: 'User 2', xp: 500, level: 1 }
      ];

      const mockSnapshot = {
        forEach: (cb) => mockUsers.forEach(u => cb({ id: u.id, data: () => u })),
      };

      const mockLimit = jest.fn().mockReturnValue({
        get: jest.fn().mockResolvedValue(mockSnapshot)
      });
      const mockOrderBy = jest.fn().mockReturnValue({
        limit: mockLimit
      });

      firebaseService.db.collection.mockReturnValueOnce({
        orderBy: mockOrderBy
      });

      const leaderboard = await gameService.getLeaderboard(2);

      expect(firebaseService.db.collection).toHaveBeenCalledWith('users');
      expect(mockOrderBy).toHaveBeenCalledWith('xp', 'desc');
      expect(mockLimit).toHaveBeenCalledWith(2);
      expect(leaderboard).toHaveLength(2);
      expect(leaderboard[0].displayName).toBe('User 1');
    });
  });
});
