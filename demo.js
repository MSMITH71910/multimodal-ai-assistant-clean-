#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Multimodal AI Assistant Demo Setup');
console.log('=====================================\n');

// Check if .env file exists
const envPath = path.join(__dirname, '.env');
if (!fs.existsSync(envPath)) {
  console.log('⚠️  No .env file found. Creating from template...');
  
  const envTemplate = `# OpenAI Configuration (Required)
OPENAI_API_KEY=your_openai_api_key_here

# Anthropic Configuration (Optional)
ANTHROPIC_API_KEY=your_anthropic_api_key_here

# Server Configuration
PORT=5000
NODE_ENV=development

# Optional: Custom model configurations
OPENAI_MODEL=gpt-4
OPENAI_VISION_MODEL=gpt-4-vision-preview
ANTHROPIC_MODEL=claude-3-sonnet-20240229
`;

  fs.writeFileSync(envPath, envTemplate);
  console.log('✅ Created .env file from template');
  console.log('📝 Please edit .env and add your API keys before starting the server\n');
} else {
  console.log('✅ .env file found\n');
}

// Check API keys
require('dotenv').config();

const hasOpenAI = !!process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here';
const hasAnthropic = !!process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_API_KEY !== 'your_anthropic_api_key_here';

console.log('🔑 API Key Status:');
console.log(`   OpenAI: ${hasOpenAI ? '✅ Configured' : '❌ Not configured'}`);
console.log(`   Anthropic: ${hasAnthropic ? '✅ Configured' : '⚠️  Optional - not configured'}\n`);

if (!hasOpenAI) {
  console.log('🚨 IMPORTANT: OpenAI API key is required for core functionality');
  console.log('   - GPT-4 for text conversations');
  console.log('   - GPT-4 Vision for image analysis');
  console.log('   - Whisper for speech-to-text\n');
  
  console.log('📋 To get an OpenAI API key:');
  console.log('   1. Go to https://platform.openai.com/');
  console.log('   2. Create an account or sign in');
  console.log('   3. Navigate to API Keys section');
  console.log('   4. Create a new API key');
  console.log('   5. Add it to your .env file\n');
}

console.log('🎯 Demo Features Available:');
console.log('   📝 Text Chat - Ask questions, get AI responses');
console.log('   🗣️  Voice Messages - Record voice, get transcribed and processed');
console.log('   🖼️  Image Analysis - Upload images for detailed analysis');
console.log('   📄 Document OCR - Extract text from documents and receipts');
console.log('   😂 Meme Explanation - Understand memes and humor');
console.log('   🧠 Context Memory - AI remembers conversation history');
console.log('   🔄 Provider Switching - Choose between GPT-4 and Claude\n');

console.log('🚀 To start the demo:');
console.log('   1. Make sure your API keys are configured in .env');
console.log('   2. Run: npm run dev');
console.log('   3. Open http://localhost:3000 in your browser');
console.log('   4. Try uploading an image or recording a voice message!\n');

console.log('💡 Demo Ideas:');
console.log('   • Upload a meme and ask "Explain this meme"');
console.log('   • Upload a receipt and ask "Extract all text from this document"');
console.log('   • Record a voice message asking about the uploaded image');
console.log('   • Use Smart Actions for quick analysis types');
console.log('   • Try continuing conversations about uploaded images\n');

console.log('🔧 Troubleshooting:');
console.log('   • If voice recording doesn\'t work, check microphone permissions');
console.log('   • If images don\'t upload, try smaller file sizes (<10MB)');
console.log('   • Check browser console for any error messages');
console.log('   • Make sure both frontend (3000) and backend (5000) are running\n');

console.log('Happy testing! 🎉');