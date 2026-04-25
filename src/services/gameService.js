const { db } = require('./firebaseService');

const usersRef = db.ref('users');

const LEARNING_REWARDS = {
  hanzi: { xp: 20, coins: 12 },
  vocab: { xp: 10, coins: 8 },
  sentence: { xp: 15, coins: 10 },
};

function getRewardForType(type) {
  return LEARNING_REWARDS[type] || LEARNING_REWARDS.vocab;
}

/**
 * Chức năng: Thêm XP cho user
 * Input: uid - string, amount - number
 * Output: Promise với số XP mới
 */
async function addXP(uid, amount) {
  try {
    const userSnapshot = await usersRef.child(uid).once('value');
    const user = userSnapshot.val() || {};
    const currentXP = Number(user.xp || 0);
    const newXP = currentXP + amount;
    const newLevel = Math.floor(newXP / 500) + 1;

    await usersRef.child(uid).update({
      xp: newXP,
      level: newLevel,
      lastActiveAt: Date.now()
    });

    return newXP;
  } catch (error) {
    console.error('gameService.addXP error:', error);
    throw error;
  }
}

/**
 * Chức năng: Thêm coins cho user
 * Input: uid - string, amount - number
 * Output: Promise với số coins mới
 */
async function addCoins(uid, amount) {
  try {
    const userSnapshot = await usersRef.child(uid).once('value');
    const user = userSnapshot.val() || {};
    const currentCoins = Number(user.coins || 0);
    const newCoins = currentCoins + amount;

    await usersRef.child(uid).update({
      coins: newCoins,
      lastActiveAt: Date.now()
    });

    return newCoins;
  } catch (error) {
    console.error('gameService.addCoins error:', error);
    throw error;
  }
}

/**
 * Chức năng: Cập nhật inventory của user
 * Input: uid - string, itemId - string, amount - number
 * Output: Promise với inventory mới
 */
async function updateInventory(uid, itemId, amount) {
  try {
    const inventoryRef = usersRef.child(uid).child('inventory').child(itemId);
    const snapshot = await inventoryRef.once('value');
    const currentAmount = Number(snapshot.val() || 0);
    const newAmount = currentAmount + amount;

    await inventoryRef.set(newAmount);
    await usersRef.child(uid).child('lastActiveAt').set(Date.now());

    return { [itemId]: newAmount };
  } catch (error) {
    console.error('gameService.updateInventory error:', error);
    throw error;
  }
}

/**
 * Chức năng: Thêm flashcard đã học vào danh sách của user
 * Input: uid - string, contentId - string
 * Output: Promise với danh sách completedLessons mới
 */
async function addLearnedFlashcard(uid, contentId) {
  try {
    const completedRef = usersRef.child(uid).child('completedLessons').child(contentId);
    await completedRef.set(Date.now());
    await usersRef.child(uid).child('lastActiveAt').set(Date.now());

    return { [contentId]: Date.now() };
  } catch (error) {
    console.error('gameService.addLearnedFlashcard error:', error);
    throw error;
  }
}

/**
 * Chức năng: Thưởng cho việc học theo loại content
 * Input: uid - string, type - string (hanzi, vocab, sentence)
 * Output: Object với type, xp, coins
 */
async function rewardLearning(uid, type) {
  try {
    const reward = getRewardForType(type);
    const xpRecord = await addXP(uid, reward.xp);
    const coinsRecord = await addCoins(uid, reward.coins);

    return {
      type,
      xp: xpRecord.xp,
      coins: coinsRecord.coins,
    };
  } catch (error) {
    console.error('gameService.rewardLearning error:', error);
    throw error;
  }
}

/**
 * Chức năng: Tạo quiz cho user dựa trên difficulty
 * Input: userUid - string, difficulty - string (easy, medium, hard)
 * Output: Array các câu hỏi quiz
 */
async function generateQuiz(userUid, difficulty = 'medium') {
  try {
    const { db } = require('./firebaseService');
    const contentRef = db.ref('learning_content');
    const snapshot = await contentRef.once('value');
    const allContent = snapshot.val() || {};

    // Filter content based on difficulty (for now, just get all)
    const contentList = Object.entries(allContent).map(([id, item]) => ({ id, ...item }));

    // Shuffle and select questions based on difficulty
    const questionCount = difficulty === 'easy' ? 5 : difficulty === 'hard' ? 10 : 7;
    const shuffled = contentList.sort(() => 0.5 - Math.random());
    const selectedContent = shuffled.slice(0, questionCount);

    // Generate quiz questions
    const questions = selectedContent.map((content) => {
      const { id, type, term, sentence, pinyin, meaning, content_data } = content;

      let prompt, answer, choices;

      switch (type) {
        case 'hanzi':
          prompt = `Hán tự: ${term}`;
          answer = meaning || content_data?.meaning || '';
          // For hanzi, create multiple choice with similar characters
          choices = [answer];
          // Add distractors (simplified for now)
          choices.push('Nghĩa khác 1', 'Nghĩa khác 2', 'Nghĩa khác 3');
          break;

        case 'vocab':
          prompt = `Từ vựng: ${term} (${pinyin})`;
          answer = meaning || content_data?.meaning || '';
          choices = [answer];
          // Add distractors from other vocab
          const distractors = shuffled.filter(c => c.id !== id && c.type === 'vocab').slice(0, 3)
            .map(c => c.meaning || c.content_data?.meaning || '');
          choices = choices.concat(distractors);
          break;

        case 'sentence':
          prompt = sentence || content_data?.sentence || term;
          answer = content_data?.translation || meaning || '';
          choices = [answer];
          // Add distractors from other sentences
          const sentDistractors = shuffled.filter(c => c.id !== id && c.type === 'sentence').slice(0, 3)
            .map(c => c.content_data?.translation || c.meaning || '');
          choices = choices.concat(sentDistractors);
          break;

        default:
          prompt = term || '';
          answer = meaning || '';
          choices = [answer, 'Option 1', 'Option 2', 'Option 3'];
      }

      // Shuffle choices
      choices = choices.sort(() => 0.5 - Math.random());

      return {
        id,
        type,
        prompt,
        pinyin: pinyin || '',
        choices,
        answer,
        difficulty
      };
    });

    return questions;
  } catch (error) {
    console.error('gameService.generateQuiz error:', error);
    throw error;
  }
}

/**
 * Chức năng: Mua item cho user, kiểm tra coins đủ và trừ coins, thêm vào inventory
 * Input: uid - string, itemId - string, price - number
 * Output: Object với success, data hoặc error
 */
async function buyItem(uid, itemId, price) {
  try {
    // Get current coins
    const userSnapshot = await usersRef.child(uid).once('value');
    const user = userSnapshot.val() || {};
    const currentCoins = Number(user.coins || 0);

    if (currentCoins < price) {
      return { success: false, error: 'Insufficient coins' };
    }

    // Deduct coins and add to inventory in transaction
    const coinsRef = usersRef.child(uid).child('coins');
    const inventoryRef = usersRef.child(uid).child('inventory').child(itemId);

    const result = await db.ref().update({
      [`users/${uid}/coins`]: currentCoins - price,
      [`users/${uid}/inventory/${itemId}`]: (user.inventory?.[itemId] || 0) + 1,
      [`users/${uid}/lastActiveAt`]: Date.now()
    });

    return { success: true, data: { coins: currentCoins - price, inventory: { [itemId]: (user.inventory?.[itemId] || 0) + 1 } } };
  } catch (error) {
    console.error('gameService.buyItem error:', error);
    return { success: false, error: 'Failed to buy item' };
  }
}

module.exports = {
  addXP,
  addCoins,
  updateInventory,
  addLearnedFlashcard,
  rewardLearning,
  generateQuiz,
  buyItem,
};
