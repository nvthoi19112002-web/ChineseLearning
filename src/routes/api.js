const express = require('express');
const router = express.Router();
const healthController = require('../controllers/healthController');
const gameController = require('../controllers/gameController');
const shopController = require('../controllers/shopController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/health', healthController.status);
router.get('/flashcards', gameController.getFlashcards);
router.get('/learning-content', gameController.getLearningContent);
router.post('/flashcards/:id/learn', authMiddleware, gameController.markContentLearned);
router.post('/learning-content/:id/learn', authMiddleware, gameController.markContentLearned);
router.get('/quiz', authMiddleware, gameController.getQuizQuestions);
router.get('/users/:uid', authMiddleware, gameController.getUser);
router.post('/users/:uid/reward', authMiddleware, gameController.rewardUser);

// Shop routes
router.get('/shop/items', shopController.getShopItems);
router.post('/shop/buy', authMiddleware, shopController.buyItem);

module.exports = router;
