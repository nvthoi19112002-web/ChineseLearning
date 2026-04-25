const { db } = require('../services/firebaseService');

const flashcardsColl = db.collection('flashcards');

exports.getAll = async () => {
  const snapshot = await flashcardsColl.get();
  const data = {};
  snapshot.forEach(doc => {
    data[doc.id] = doc.data();
  });
  return data;
};

exports.getById = async (id) => {
  const doc = await flashcardsColl.doc(id).get();
  return doc.exists ? doc.data() : null;
};

exports.create = async (flashcard) => {
  const docRef = flashcardsColl.doc();
  const data = {
    ...flashcard,
    createdAt: flashcard.createdAt || Date.now(),
  };
  await docRef.set(data);
  return { id: docRef.id, ...data };
};
