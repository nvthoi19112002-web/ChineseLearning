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
        coins: 0,
        inventory: {},
        completedLessons: {},
        lastActiveAt: Date.now(),
      });
    }
    res.json({ uid, ...user });
  } catch (error) {
    res.status(500).json({ error: 'Unable to load user data.' });
  }
};

exports.markContentLearned = async (req, res) => {
  try {
    const uid = req.user?.uid || DEFAULT_USER;
    const contentId = req.params.id;
    const content = await learningContentModel.getById(contentId);
    const type = content?.type || req.body.type || 'vocab';
    const reward = await gameService.rewardLearning(uid, type);
    await gameService.addLearnedFlashcard(uid, contentId);
    res.json({ success: true, contentId, reward });
  } catch (error) {
    res.status(500).json({ error: 'Unable to mark content as learned.' });
  }
};

exports.markFlashcardLearned = exports.markContentLearned;

exports.getQuizQuestions = async (req, res) => {
  try {
    const contents = await learningContentModel.getAll();
    const list = Object.entries(contents).map(([id, item]) => ({ id, ...item }));
    const shuffle = (array) => array.sort(() => 0.5 - Math.random());

    const questions = shuffle(list)
      .slice(0, 5)
      .map((card) => {
        const answer =
          card.type === 'sentence'
            ? card.content_data?.translation || card.meaning || card.content_data?.meaning || ''
            : card.content_data?.meaning || card.meaning || '';

        const prompt =
          card.type === 'sentence'
            ? card.sentence || card.content_data?.sentence || card.title || card.term || ''
            : card.term || card.title || card.content_data?.term || '';

        const distractors = shuffle(list.filter((candidate) => candidate.id !== card.id))
          .slice(0, 3)
          .map((candidate) =>
            candidate.type === 'sentence'
              ? candidate.content_data?.translation || candidate.meaning || candidate.content_data?.meaning || '...'
              : candidate.content_data?.meaning || candidate.meaning || candidate.term || '...'
          );

        const choices = shuffle(Array.from(new Set([answer, ...distractors])).slice(0, 4));

        return {
          id: card.id,
          prompt,
          type: card.type,
          pinyin: card.pinyin || '',
          choices,
          answer,
        };
      });

    res.json({ questions });
  } catch (error) {
    res.status(500).json({ error: 'Unable to load quiz questions.' });
  }
};

exports.rewardUser = async (req, res) => {
  try {
    const uid = req.user?.uid || req.params.uid || DEFAULT_USER;
    if (req.params.uid && req.user?.uid && req.params.uid !== req.user.uid) {
      return res.status(403).json({ error: 'Forbidden user access' });
    }

    const { xp = 0, coins = 0, type } = req.body;
    const result = {};

    if (type) {
      result.reward = await gameService.rewardLearning(uid, type);
    } else {
      if (Number(xp) > 0) {
        result.xp = await gameService.addXP(uid, Number(xp));
      }
      if (Number(coins) > 0) {
        result.coins = await gameService.addCoins(uid, Number(coins));
      }
    }

    res.json({ success: true, ...result });
  } catch (error) {
    res.status(500).json({ error: 'Unable to reward user.' });
  }
};
