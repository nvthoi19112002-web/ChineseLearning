const { db } = require('./firebaseService');

const usersColl = db.collection('users');

const LEARNING_REWARDS = {
  hanzi: { xp: 20, coins: 12 },
  vocab: { xp: 10, coins: 8 },
  sentence: { xp: 15, coins: 10 },
};

function getRewardForType(type, hskLevel = 1) {
  const base = LEARNING_REWARDS[type] || LEARNING_REWARDS.vocab;
  // Tăng thưởng theo HSK Level (ví dụ: mỗi level tăng 20%)
  const multiplier = 1 + (hskLevel - 1) * 0.2;
  return {
    xp: Math.round(base.xp * multiplier),
    coins: Math.round(base.coins * multiplier)
  };
}

/**
 * Chức năng: Thêm XP cho user
 * Input: uid - string, amount - number
 * Output: Promise với số XP mới
 */
async function addXP(uid, amount) {
  try {
    const userDoc = await usersColl.doc(uid).get();
    const user = userDoc.exists ? userDoc.data() : {};
    const currentXP = Number(user.xp || 0);
    const newXP = currentXP + amount;
    const newLevel = Math.floor(newXP / 500) + 1;

    await usersColl.doc(uid).set({
      xp: newXP,
      level: newLevel,
      lastActiveAt: Date.now()
    }, { merge: true });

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
    const userDoc = await usersColl.doc(uid).get();
    const user = userDoc.exists ? userDoc.data() : {};
    const currentCoins = Number(user.coins || 0);
    const newCoins = currentCoins + amount;

    await usersColl.doc(uid).set({
      coins: newCoins,
      lastActiveAt: Date.now()
    }, { merge: true });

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
    const userDoc = await usersColl.doc(uid).get();
    const user = userDoc.exists ? userDoc.data() : {};
    const inventory = user.inventory || {};
    const currentAmount = Number(inventory[itemId] || 0);
    const newAmount = currentAmount + amount;

    await usersColl.doc(uid).set({
      inventory: {
        ...inventory,
        [itemId]: newAmount
      },
      lastActiveAt: Date.now()
    }, { merge: true });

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
    const userDoc = await usersColl.doc(uid).get();
    const user = userDoc.exists ? userDoc.data() : {};
    const completedLessons = user.completedLessons || {};
    const now = Date.now();

    await usersColl.doc(uid).set({
      completedLessons: {
        ...completedLessons,
        [contentId]: now
      },
      lastActiveAt: now
    }, { merge: true });

    return { [contentId]: now };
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
    const userDoc = await usersColl.doc(uid).get();
    const user = userDoc.exists ? userDoc.data() : {};
    const hskLevel = user.hskLevel || 1;

    const reward = getRewardForType(type, hskLevel);
    const newXP = await addXP(uid, reward.xp);
    const newCoins = await addCoins(uid, reward.coins);

    return {
      type,
      xp: reward.xp,
      coins: reward.coins,
      totalXP: newXP,
      totalCoins: newCoins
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
async function generateQuiz(userUid, lang = 'zh', difficulty = 'medium') {
  try {
    const userDoc = await usersColl.doc(userUid).get();
    const user = userDoc.exists ? userDoc.data() : {};
    const currentLang = lang || user.currentLearningLang || 'zh';
    const userLevel = (user.levels && user.levels[currentLang]) || 1;

    const contentColl = db.collection('learning_content');
    const snapshot = await contentColl.where('lang', '==', currentLang).get();
    const contentList = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      if ((data.level || data.hskLevel || 1) <= userLevel) {
        contentList.push({ id: doc.id, ...data });
      }
    });

    if (contentList.length === 0) {
      return [];
    }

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
          choices = [answer];
          choices.push('Nghĩa khác 1', 'Nghĩa khác 2', 'Nghĩa khác 3');
          break;

        case 'vocab':
          prompt = `Từ vựng: ${term} (${pinyin})`;
          answer = meaning || content_data?.meaning || '';
          choices = [answer];
          const distractors = shuffled.filter(c => c.id !== id && c.type === 'vocab').slice(0, 3)
            .map(c => c.meaning || c.content_data?.meaning || '');
          choices = choices.concat(distractors);
          break;

        case 'sentence':
          prompt = sentence || content_data?.sentence || term;
          answer = content_data?.translation || meaning || '';
          choices = [answer];
          const sentDistractors = shuffled.filter(c => c.id !== id && c.type === 'sentence').slice(0, 3)
            .map(c => c.content_data?.translation || c.meaning || '');
          choices = choices.concat(sentDistractors);
          break;

        default:
          prompt = term || '';
          answer = meaning || '';
          choices = [answer, 'Option 1', 'Option 2', 'Option 3'];
      }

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
    const userDocRef = usersColl.doc(uid);
    const result = await db.runTransaction(async (transaction) => {
      const userDoc = await transaction.get(userDocRef);
      const user = userDoc.exists ? userDoc.data() : {};
      const currentCoins = Number(user.coins || 0);

      if (currentCoins < price) {
        throw new Error('Insufficient coins');
      }

      const inventory = user.inventory || {};
      const newAmount = (inventory[itemId] || 0) + 1;
      const newCoins = currentCoins - price;

      transaction.update(userDocRef, {
        coins: newCoins,
        [`inventory.${itemId}`]: newAmount,
        lastActiveAt: Date.now()
      });

      return { coins: newCoins, inventory: { [itemId]: newAmount } };
    });

    return { success: true, data: result };
  } catch (error) {
    console.error('gameService.buyItem error:', error.message);
    return { success: false, error: error.message || 'Failed to buy item' };
  }
}

/**
 * Chức năng: Rèn trang bị - tiêu tốn base item và coins để lấy target item
 * Input: uid - string, baseItemId - string, targetItemId - string, forgeCost - number
 * Output: Object với success, data hoặc error
 */
async function forgeItem(uid, baseItemId, targetItemId, forgeCost) {
  try {
    const userDocRef = usersColl.doc(uid);
    const result = await db.runTransaction(async (transaction) => {
      const userDoc = await transaction.get(userDocRef);
      const user = userDoc.exists ? userDoc.data() : {};
      
      const currentCoins = Number(user.coins || 0);
      const inventory = user.inventory || {};
      const baseItemCount = Number(inventory[baseItemId] || 0);

      if (currentCoins < forgeCost) {
        throw new Error('Insufficient coins for forging');
      }
      if (baseItemCount < 1) {
        throw new Error('Insufficient base items');
      }

      const newBaseAmount = baseItemCount - 1;
      const newTargetAmount = (inventory[targetItemId] || 0) + 1;
      const newCoins = currentCoins - forgeCost;

      transaction.update(userDocRef, {
        coins: newCoins,
        [`inventory.${baseItemId}`]: newBaseAmount,
        [`inventory.${targetItemId}`]: newTargetAmount,
        lastActiveAt: Date.now()
      });

      return { 
        coins: newCoins, 
        inventory: { 
          [baseItemId]: newBaseAmount,
          [targetItemId]: newTargetAmount
        } 
      };
    });

    return { success: true, data: result };
  } catch (error) {
    console.error('gameService.forgeItem error:', error.message);
    return { success: false, error: error.message || 'Failed to forge item' };
  }
}

/**
 * Chức năng: Lấy danh sách bảng xếp hạng người dùng theo XP
 * Input: limit - number
 * Output: Array danh sách người dùng
 */
async function getLeaderboard(limit = 10) {
  try {
    const snapshot = await usersColl
      .orderBy('xp', 'desc')
      .limit(limit)
      .get();

    const leaderboard = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      leaderboard.push({
        uid: doc.id,
        displayName: data.displayName || data.email?.split('@')[0] || 'Anonymous',
        level: data.level || 1,
        xp: data.xp || 0,
        avatar_url: data.avatar_url || ''
      });
    });

    return leaderboard;
  } catch (error) {
    console.error('gameService.getLeaderboard error:', error);
    throw error;
  }
}

/**
 * Chức năng: Quay Gacha triệu hồi nhân vật hoặc vật phẩm
 * Input: uid - string, bannerId - string
 * Output: Object kết quả summon
 */
async function summon(uid, bannerId = 'standard') {
  try {
    const userDocRef = usersColl.doc(uid);
    const poolSnapshot = await db.collection('gacha_pool').where('bannerId', '==', bannerId).get();
    const pool = [];
    poolSnapshot.forEach(doc => pool.push({ id: doc.id, ...doc.data() }));

    if (pool.length === 0) throw new Error('Gacha pool is empty');

    const summonCost = 100; // Chi phí mỗi lần quay

    const result = await db.runTransaction(async (transaction) => {
      const userDoc = await transaction.get(userDocRef);
      const user = userDoc.exists ? userDoc.data() : {};
      const currentCoins = Number(user.coins || 0);

      if (currentCoins < summonCost) throw new Error('Insufficient coins for summon');

      // Xác suất: Legendary (2%), Rare (10%), Common (88%)
      const rand = Math.random() * 100;
      let rarity = 'common';
      if (rand < 2) rarity = 'legendary';
      else if (rand < 12) rarity = 'rare';

      const filteredPool = pool.filter(p => p.rarity === rarity);
      const reward = filteredPool[Math.floor(Math.random() * filteredPool.length)] || pool[0];

      const inventory = user.inventory || { characters: [], items: [] };
      if (reward.type === 'character') {
        inventory.characters.push({ id: reward.id, name: reward.name, level: 1, summonedAt: Date.now() });
      } else {
        inventory.items.push({ id: reward.id, name: reward.name, stats: reward.stats, equipped: false });
      }

      transaction.update(userDocRef, {
        coins: currentCoins - summonCost,
        inventory,
        lastActiveAt: Date.now()
      });

      return { reward, coinsLeft: currentCoins - summonCost };
    });

    return { success: true, ...result };
  } catch (error) {
    console.error('gameService.summon error:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Chức năng: Khởi tạo trận đấu giữa người dùng và quái vật
 * Input: uid - string, monsterId - string
 * Output: Object thông tin trận đấu
 */
async function startBattle(uid, monsterId) {
  try {
    const userDoc = await usersColl.doc(uid).get();
    const user = userDoc.exists ? userDoc.data() : {};
    
    const monsterDoc = await db.collection('monsters').doc(monsterId).get();
    if (!monsterDoc.exists) throw new Error('Monster not found');
    const monster = monsterDoc.data();

    // Tính toán HP của user dựa trên level và trang bị
    const currentLang = user.activeLang || 'zh';
    const langLevel = (user.learningProgress && user.learningProgress[currentLang]?.level) || 1;
    const baseHP = 100 + (langLevel * 10);
    
    // Bonus từ trang bị
    let hpBonus = 0;
    user.inventory?.items?.forEach(item => {
      if (item.equipped && item.stats?.hp_bonus) hpBonus += item.stats.hp_bonus;
    });

    return {
      success: true,
      battleId: `battle_${Date.now()}`,
      user: {
        hp: baseHP + hpBonus,
        maxHP: baseHP + hpBonus,
        name: user.displayName || 'Hero'
      },
      monster: {
        id: monsterId,
        hp: monster.hp || 100,
        maxHP: monster.hp || 100,
        name: monster.name || 'Monster',
        attack: monster.attack || 10
      }
    };
  } catch (error) {
    console.error('gameService.startBattle error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Chức năng: Tính toán sát thương khi trả lời đúng
 */
function calculateDamage(user, monster) {
  const currentLang = user.activeLang || 'zh';
  const langLevel = (user.learningProgress && user.learningProgress[currentLang]?.level) || 1;
  
  let damage = 10 + (langLevel * 2);
  
  // Cộng thêm từ nhân vật và vũ khí
  if (user.equipped?.characterId) {
    const char = user.inventory?.characters?.find(c => c.id === user.equipped.characterId);
    damage += (char?.level || 1) * 2;
  }
  
  user.inventory?.items?.forEach(item => {
    if (item.equipped && item.stats?.attack_bonus) damage += item.stats.attack_bonus;
  });

  return Math.round(damage);
}

module.exports = {
  addXP,
  addCoins,
  updateInventory,
  addLearnedFlashcard,
  rewardLearning,
  generateQuiz,
  buyItem,
  forgeItem,
  getLeaderboard,
  summon,
  startBattle,
  calculateDamage
};
