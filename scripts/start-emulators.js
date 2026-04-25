#!/usr/bin/env node

/**
 * Firebase Emulators Setup Script
 * Run this to start Firebase emulators for development
 */

const { exec } = require('child_process');
const path = require('path');

console.log('🚀 Starting Firebase Emulators for Chinese Learning App...\n');

console.log('📋 Prerequisites:');
console.log('1. Install Firebase CLI: npm install -g firebase-tools');
console.log('2. Login to Firebase: firebase login');
console.log('3. Initialize project: firebase init emulators (select Auth, Database, Firestore)\n');

console.log('🔧 Starting emulators...');

// Start Firebase emulators
const emulatorProcess = exec('firebase emulators:start', {
  cwd: path.join(__dirname, '..'),
  stdio: 'inherit'
});

emulatorProcess.on('close', (code) => {
  console.log(`\n🔴 Emulators stopped with code ${code}`);
});

emulatorProcess.on('error', (error) => {
  console.error('❌ Failed to start emulators:', error.message);
  console.log('\n💡 Make sure Firebase CLI is installed and you are logged in.');
  console.log('   Run: npm install -g firebase-tools');
  console.log('   Then: firebase login');
});