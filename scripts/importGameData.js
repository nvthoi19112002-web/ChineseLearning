const fs = require('fs');
const path = require('path');
require('dotenv').config();
const { db } = require('../src/services/firebaseService');

const USAGE = `Usage: node scripts/importGameData.js <path-to-file> <collection>
Collections: learning_content, monsters, gacha_pool
`;

async function importData() {
  const [,, filePath, collection] = process.argv;
  if (!filePath || !collection) {
    console.log(USAGE);
    process.exit(1);
  }

  const absolutePath = path.isAbsolute(filePath) ? filePath : path.join(process.cwd(), filePath);
  const data = JSON.parse(fs.readFileSync(absolutePath, 'utf8'));
  const items = Array.isArray(data) ? data : data.items;
  const lang = data.lang || 'zh';

  const collRef = db.collection(collection);
  let count = 0;

  for (const item of items) {
    if (collection === 'learning_content') item.lang = lang;
    
    // Idempotent check for content
    if (collection === 'learning_content') {
       const exists = await collRef.where('term', '==', item.term).where('lang', '==', lang).get();
       if (!exists.empty) continue;
    }

    const docId = item.id || collRef.doc().id;
    await collRef.doc(docId).set({ ...item, createdAt: Date.now() }, { merge: true });
    count++;
  }

  console.log(`Imported ${count} items into ${collection}`);
}

importData().catch(console.error);
