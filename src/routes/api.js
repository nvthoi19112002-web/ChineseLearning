const express = require('express');
const router = express.Router();
const healthController = require('../controllers/healthController');
const gameController = require('../controllers/gameController');
const shopController = require('../controllers/shopController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/health', healthController.status);

// Game routes
router.get('/learning-content', gameController.getLearningContent);
router.post('/learning-content/:id/learn', authMiddleware, gameController.markContentLearned);
router.get('/quiz', authMiddleware, gameController.getQuizQuestions);
router.get('/leaderboard', authMiddleware, gameController.getLeaderboard);
router.get('/users/:uid', authMiddleware, gameController.getUser);
router.post('/users/:uid', authMiddleware, gameController.updateUser); // Thêm route cập nhật user
router.post('/summon', authMiddleware, async (req, res) => {
  try {
    const result = await gameService.summon(req.user.uid);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.post('/battle/start', authMiddleware, async (req, res) => {
  try {
    const result = await gameService.startBattle(req.user.uid, req.body.monsterId);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Shop routes
router.get('/shop/items', shopController.getShopItems);
router.post('/shop/buy', authMiddleware, shopController.buyItem);
router.post('/shop/forge', authMiddleware, shopController.forgeItem);

module.exports = router;
