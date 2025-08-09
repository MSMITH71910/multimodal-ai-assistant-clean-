#!/usr/bin/env node

const http = require('http');
const fs = require('fs');
const path = require('path');

console.log('🏥 Multimodal AI Assistant Health Check');
console.log('======================================\n');

// Check .env file
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  console.log('✅ .env file exists');
  
  // Load and check environment variables
  const envContent = fs.readFileSync(envPath, 'utf8');
  const hasOpenAI = envContent.includes('OPENAI_API_KEY=') && !envContent.includes('OPENAI_API_KEY=your_openai_api_key_here');
  const hasAnthropic = envContent.includes('ANTHROPIC_API_KEY=') && !envContent.includes('ANTHROPIC_API_KEY=your_anthropic_api_key_here');
  
  console.log(`   OpenAI API Key: ${hasOpenAI ? '✅ Configured' : '❌ Not configured'}`);
  console.log(`   Anthropic API Key: ${hasAnthropic ? '✅ Configured' : '⚠️  Optional'}`);
} else {
  console.log('❌ .env file missing');
}

// Check dependencies
const checkDeps = (dir, name) => {
  const nodeModulesPath = path.join(__dirname, dir, 'node_modules');
  const packageJsonPath = path.join(__dirname, dir, 'package.json');
  
  if (fs.existsSync(packageJsonPath)) {
    console.log(`✅ ${name} package.json exists`);
    if (fs.existsSync(nodeModulesPath)) {
      console.log(`✅ ${name} dependencies installed`);
    } else {
      console.log(`❌ ${name} dependencies not installed`);
    }
  } else {
    console.log(`❌ ${name} package.json missing`);
  }
};

console.log('\n📦 Dependencies:');
checkDeps('.', 'Root');
checkDeps('server', 'Server');
checkDeps('client', 'Client');

// Check if server is running
console.log('\n🌐 Server Status:');
const req = http.request({
  hostname: 'localhost',
  port: 5000,
  path: '/api/health',
  method: 'GET',
  timeout: 3000
}, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    try {
      const health = JSON.parse(data);
      console.log('✅ Server is running');
      console.log(`   Status: ${health.status}`);
      console.log(`   OpenAI: ${health.services.openai ? '✅' : '❌'}`);
      console.log(`   Anthropic: ${health.services.anthropic ? '✅' : '❌'}`);
    } catch (e) {
      console.log('⚠️  Server responded but with invalid JSON');
    }
  });
});

req.on('error', () => {
  console.log('❌ Server is not running');
  console.log('   Run: npm run dev');
});

req.on('timeout', () => {
  console.log('⏱️  Server request timed out');
  req.destroy();
});

req.end();

// Check client
console.log('\n🖥️  Client Status:');
const clientReq = http.request({
  hostname: 'localhost',
  port: 3000,
  path: '/',
  method: 'GET',
  timeout: 3000
}, (res) => {
  console.log('✅ Client is running on http://localhost:3000');
});

clientReq.on('error', () => {
  console.log('❌ Client is not running');
  console.log('   Run: npm run dev');
});

clientReq.on('timeout', () => {
  console.log('⏱️  Client request timed out');
  clientReq.destroy();
});

clientReq.end();

setTimeout(() => {
  console.log('\n🎯 Next Steps:');
  console.log('1. Make sure your API keys are configured in .env');
  console.log('2. Run: npm run dev');
  console.log('3. Open: http://localhost:3000');
  console.log('4. Test with voice, images, and text!');
}, 1000);