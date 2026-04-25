const { db } = require('../services/firebaseService');

const flashcardsRef = db.ref('flashcards');

exports.getAll = async () => {
  const snapshot = await flashcardsRef.once('value');
  return snapshot.val() || {};
};

exports.getById = async (id) => {
  const snapshot = await flashcardsRef.child(id).once('value');
  return snapshot.val();
};

exports.create = async (flashcard) => {
  const newRef = flashcardsRef.push();
  await newRef.set({
    ...flashcard,
    createdAt: flashcard.createdAt || Date.now(),
  });
  return { id: newRef.key, ...flashcard };
};
