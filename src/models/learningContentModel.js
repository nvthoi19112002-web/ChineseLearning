const { db } = require('../services/firebaseService');

const contentColl = db.collection('learning_content');

exports.getAll = async () => {
  const snapshot = await contentColl.get();
  const data = {};
  snapshot.forEach(doc => {
    data[doc.id] = doc.data();
  });
  return data;
};

exports.getById = async (id) => {
  const doc = await contentColl.doc(id).get();
  return doc.exists ? doc.data() : null;
};

exports.create = async (content) => {
  const docRef = contentColl.doc();
  const data = {
    ...content,
    createdAt: content.createdAt || Date.now(),
  };
  await docRef.set(data);
  return { id: docRef.id, ...data };
};
