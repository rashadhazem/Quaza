#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 QUIZA Setup Script');
console.log('=====================\n');

// Check if .env file exists
const envPath = path.join(__dirname, 'backend', '.env');
if (!fs.existsSync(envPath)) {
  console.log('📝 Creating .env file from template...');
  const envExamplePath = path.join(__dirname, 'backend', 'env.example');
  if (fs.existsSync(envExamplePath)) {
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✅ .env file created successfully!');
    console.log('⚠️  Please update the .env file with your actual values.');
  } else {
    console.log('❌ env.example file not found!');
  }
} else {
  console.log('✅ .env file already exists');
}

// Check package.json files
const backendPackagePath = path.join(__dirname, 'backend', 'package.json');
const frontendPackagePath = path.join(__dirname, 'frontend', 'package.json');

if (fs.existsSync(backendPackagePath)) {
  console.log('✅ Backend package.json found');
} else {
  console.log('❌ Backend package.json not found');
}

if (fs.existsSync(frontendPackagePath)) {
  console.log('✅ Frontend package.json found');
} else {
  console.log('❌ Frontend package.json not found');
}

console.log('\n📋 Next Steps:');
console.log('1. cd backend && npm install');
console.log('2. cd ../frontend && npm install');
console.log('3. Update backend/.env with your MongoDB URI and JWT secret');
console.log('4. Start MongoDB service');
console.log('5. Run backend: npm run dev');
console.log('6. Run frontend: npm start');
console.log('\n🎉 Happy coding with QUIZA!'); 