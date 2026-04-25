const fs = require('fs');
const path = require('path');
const csvParser = require('csv-parser');
require('dotenv').config();

// Environment Switch: Emulator vs Production
const useEmulator = process.env.NODE_ENV !== 'production' && process.env.FIRESTORE_EMULATOR_HOST;

if (useEmulator) {
  console.log('Import Script: Connecting to FIRESTORE EMULATOR mode');
} else {
  console.log('Import Script: Connecting to PRODUCTION mode');
  if (!process.env.FIREBASE_SERVICE_ACCOUNT_JSON && !process.env.FIREBASE_SERVICE_ACCOUNT_PATH && !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    console.error('ERROR: Missing Firebase credentials for Production import.');
    process.exit(1);
  }
}

const { db } = require('../src/services/firebaseService');

const USAGE = `Usage: node scripts/importData.js <path-to-file> [databasePath]

Examples:
  node scripts/importData.js data/learning_content.json learning_content
  node scripts/importData.js data/items.json items
`;

function parseJsonField(value) {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function normalizeRecord(item, databasePath) {
  const timestamp = item.createdAt ? Number(item.createdAt) : Date.now();

  if (databasePath === 'items') {
    return {
      name: String(item.name || ''),
      type: String(item.type || 'weapon'),
      rarity: String(item.rarity || 'common'),
      stats: {
        xp_bonus: Number(item.stats?.xp_bonus || 0),
        hp_bonus: Number(item.stats?.hp_bonus || 0),
      },
      image_url: item.image_url || item.imageUrl || '',
      createdAt: timestamp,
    };
  }

  if (databasePath === 'users') {
    return {
      xp: Number(item.xp || 0),
      level: Number(item.level || 1),
      currentLearningLang: item.currentLearningLang || 'zh',
      levels: item.levels || { zh: Number(item.hskLevel || 1), ja: 1 },
      coins: Number(item.coins || 0),
      inventory: item.inventory || item.items || {},
      completedLessons: item.completedLessons || {},
      lastActiveAt: item.lastActiveAt ? Number(item.lastActiveAt) : timestamp,
    };
  }

  if (databasePath === 'learning_content') {
    const contentData = parseJsonField(item.content_data || item.contentData || {});
    return {
      lang: item.lang || contentData.lang || 'zh',
      level: Number(item.level || contentData.level || item.hskLevel || 1),
      type: ['hanzi', 'vocab', 'sentence'].includes(item.type) ? item.type : 'vocab',
      title: item.title || item.term || item.sentence || contentData.title || '',
      term: item.term || contentData.term || '',
      sentence: item.sentence || contentData.sentence || '',
      pinyin: item.pinyin || contentData.pinyin || '',
      meaning: item.meaning || contentData.meaning || contentData.translation || '',
      vietnameseMeaning: item.vietnameseMeaning || contentData.vietnameseMeaning || '',
      example: item.example || contentData.example || '',
      content_data: contentData,
      tags: item.tags || (typeof item.tags === 'string' ? item.tags.split(',').map((tag) => tag.trim()) : []),
      createdAt: timestamp,
    };
  }

  return {
    ...item,
    createdAt: timestamp,
  };
}

async function importJson(filePath, databasePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const data = JSON.parse(content);
  
  let records = [];
  let fileLang = 'zh';

  if (Array.isArray(data)) {
    records = data;
  } else if (data.items && Array.isArray(data.items)) {
    records = data.items;
    fileLang = data.lang || 'zh';
  } else {
    throw new Error('JSON import file format invalid. Must be array or { lang, items }.');
  }

  const coll = db.collection(databasePath);
  
  // For idempotent check, we'll fetch existing records
  const existingSnapshot = await coll.get();
  const existingKeys = new Set();
  existingSnapshot.forEach(doc => {
    const d = doc.data();
    existingKeys.add(`${d.term || d.name || ''}_${d.lang || 'zh'}_${d.type || ''}`);
  });

  let importedCount = 0;

  for (const item of records) {
    if (!item.lang) item.lang = fileLang;
    const compositeKey = `${item.term || item.name || ''}_${item.lang}_${item.type || ''}`;
    
    if (compositeKey && existingKeys.has(compositeKey)) {
      console.log(`Skipping existing record: ${compositeKey}`);
      continue;
    }

    const normalized = normalizeRecord(item, databasePath);
    const docRef = item.id ? coll.doc(item.id) : coll.doc();
    await docRef.set(normalized);
    importedCount++;
  }

  console.log(`Imported ${importedCount} new records into collection: ${databasePath}`);
}

function importCsv(filePath, databasePath) {
  return new Promise((resolve, reject) => {
    const records = [];
    fs.createReadStream(filePath)
      .pipe(csvParser())
      .on('data', (row) => {
        const rowWithParsedData = {
          ...row,
          content_data: parseJsonField(row.content_data),
        };
        const parsed = normalizeRecord(rowWithParsedData, databasePath);
        records.push(parsed);
      })
      .on('end', async () => {
        try {
          const coll = db.collection(databasePath);
          for (const item of records) {
            const docRef = item.id ? coll.doc(item.id) : coll.doc();
            await docRef.set(item);
          }
          console.log(`Imported ${records.length} records into collection: ${databasePath}`);
          resolve();
        } catch (error) {
          reject(error);
        }
      })
      .on('error', reject);
  });
}

async function run() {
  const [,, rawPath, databasePath = 'learning_content'] = process.argv;

  if (!rawPath) {
    console.error(USAGE);
    process.exit(1);
  }

  const filePath = path.isAbsolute(rawPath) ? rawPath : path.join(process.cwd(), rawPath);

  if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    process.exit(1);
  }

  const extension = path.extname(filePath).toLowerCase();

  try {
    if (extension === '.json') {
      await importJson(filePath, databasePath);
    } else if (extension === '.csv') {
      await importCsv(filePath, databasePath);
    } else {
      throw new Error('Unsupported file format. Use CSV or JSON.');
    }
    process.exit(0);
  } catch (error) {
    console.error('Import failed:', error.message);
    process.exit(1);
  }
}

run();
