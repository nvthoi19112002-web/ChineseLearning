const { db } = require('../services/firebaseService');

const contentRef = db.ref('learning_content');

exports.getAll = async () => {
  const snapshot = await contentRef.once('value');
  return snapshot.val() || {};
};

exports.getById = async (id) => {
  const snapshot = await contentRef.child(id).once('value');
  return snapshot.val();
};

exports.create = async (content) => {
  const newRef = contentRef.push();
  await newRef.set({
    ...content,
    createdAt: content.createdAt || Date.now(),
  });
  return { id: newRef.key, ...content };
};
