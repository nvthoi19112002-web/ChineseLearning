const learningContentModel = require('../models/learningContentModel');
const userModel = require('../models/userModel');
const gameService = require('../services/gameService');

const DEFAULT_USER = 'demo-user';

exports.getFlashcards = async (req, res) => {
  try {
    const contents = await learningContentModel.getAll();
    const list = Object.entries(contents).map(([id, item]) => ({ id, ...item }));
    res.json({ flashcards: list });
  } catch (error) {
    res.status(500).json({ error: 'Unable to load learning content.' });
  }
};

exports.getLearningContent = exports.getFlashcards;

exports.getUser = async (req, res) => {
  try {
    const uid = req.user?.uid || req.params.uid || DEFAULT_USER;
    if (req.params.uid && req.user?.uid && req.params.uid !== req.user.uid) {
      return res.status(403).json({ error: 'Forbidden user access' });
    }

    let user = await userModel.getById(uid);
    if (!user) {
      user = await userModel.createOrUpdate(uid, {
        xp: 0,
        level: 1,
        activeLang: 'zh',
        learningProgress: { zh: { level: 1, xp: 0 } },
        coins: 0,
        inventory: { characters: [], items: [] },
        lastActiveAt: Date.now(),
      });
    }
    res.json({ uid, ...user });
  } catch (error) {
    res.status(500).json({ error: 'Unable to load user data.' });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const uid = req.params.uid;
    if (req.user.uid !== uid) return res.status(403).json({ error: 'Forbidden' });
    const result = await userModel.createOrUpdate(uid, req.body);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user' });
  }
};

exports.getLeaderboard = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const leaderboard = await gameService.getLeaderboard(limit);
    res.json({ success: true, data: leaderboard });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({ success: false, error: 'Unable to load leaderboard.' });
  }
};

exports.markContentLearned = async (req, res) => {
  try {
    const uid = req.user?.uid || DEFAULT_USER;
    const contentId = req.params.id;
    const content = await learningContentModel.getById(contentId);
    const type = content?.type || req.body.type || 'vocab';
    const rewardData = await gameService.rewardLearning(uid, type);
    await gameService.addLearnedFlashcard(uid, contentId);
    res.json({ success: true, contentId, reward: rewardData });
  } catch (error) {
    res.status(500).json({ error: 'Unable to mark content as learned.' });
  }
};

exports.getQuizQuestions = async (req, res) => {
  try {
    const uid = req.user?.uid || DEFAULT_USER;
    const { difficulty = 'medium', lang } = req.query;
    const questions = await gameService.generateQuiz(uid, lang, difficulty);
    res.json({ questions });
  } catch (error) {
    res.status(500).json({ error: 'Unable to load quiz questions.' });
  }
};
