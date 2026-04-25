const fs = require('fs');
const path = require('path');
const csvParser = require('csv-parser');
const { db } = require('../src/services/firebaseService');

const USAGE = `Usage: node scripts/importData.js <path-to-file> [databasePath]

Examples:
  node scripts/importData.js data/learning_content.json learning_content
  node scripts/importData.js data/learning_content.csv learning_content
  node scripts/importData.js data/items.json items
  node scripts/importData.js data/users.json users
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
      coins: Number(item.coins || 0),
      inventory: item.inventory || item.items || {},
      completedLessons: item.completedLessons || {},
      lastActiveAt: item.lastActiveAt ? Number(item.lastActiveAt) : timestamp,
    };
  }

  if (databasePath === 'learning_content') {
    const contentData = parseJsonField(item.content_data || item.contentData || {});
    return {
      type: ['hanzi', 'vocab', 'sentence'].includes(item.type) ? item.type : 'vocab',
      title: item.title || item.term || item.sentence || contentData.title || '',
      term: item.term || contentData.term || '',
      sentence: item.sentence || contentData.sentence || '',
      pinyin: item.pinyin || contentData.pinyin || '',
      meaning: item.meaning || contentData.meaning || contentData.translation || '',
      example: item.example || contentData.example || '',
      content_data: contentData,
      tags: item.tags || (typeof item.tags === 'string' ? item.tags.split(',').map((tag) => tag.trim()) : []),
      createdAt: timestamp,
    };
  }

  if (databasePath === 'flashcards') {
    return {
      term: item.term || item.word || '',
      pinyin: item.pinyin || '',
      meaning: item.meaning || item.definition || '',
      example: item.example || '',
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
  const records = JSON.parse(content);
  if (!Array.isArray(records)) {
    throw new Error('JSON import file must contain an array of objects.');
  }

  const ref = db.ref(databasePath);
  const updates = {};

  records.forEach((item) => {
    const id = item.id || ref.push().key;
    updates[id] = normalizeRecord(item, databasePath);
  });

  await ref.update(updates);
  console.log(`Imported ${records.length} records into /${databasePath}`);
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
          const ref = db.ref(databasePath);
          const updates = {};
          records.forEach((item) => {
            const id = item.id || ref.push().key;
            updates[id] = item;
          });
          await ref.update(updates);
          console.log(`Imported ${records.length} records into /${databasePath}`);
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
