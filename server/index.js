const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { Server } = require('socket.io');
const http = require('http');
require('dotenv').config({ path: '../.env' });

const aiService = require('./services/aiService');
const voiceService = require('./services/voiceService');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Handle text messages
  socket.on('text-message', async (data) => {
    try {
      const { content, provider, sessionId = socket.id } = data;
      console.log(`Processing text message with ${provider}:`, content);
      
      const response = await aiService.processTextMessage(content, provider, sessionId);
      
      socket.emit('ai-response', {
        content: response,
        provider: provider,
        sessionId: sessionId
      });
    } catch (error) {
      console.error('Error processing text message:', error);
      socket.emit('error', { message: 'Failed to process text message' });
    }
  });

  // Handle conversation continuation
  socket.on('continue-conversation', async (data) => {
    try {
      const { content, sessionId = socket.id } = data;
      console.log('Continuing conversation:', content);
      
      const response = await aiService.continueImageConversation(content, sessionId);
      
      socket.emit('ai-response', {
        content: response,
        provider: 'openai',
        sessionId: sessionId
      });
    } catch (error) {
      console.error('Error continuing conversation:', error);
      socket.emit('error', { message: 'Failed to continue conversation' });
    }
  });

  // Handle clear conversation
  socket.on('clear-conversation', (data) => {
    try {
      const { sessionId = socket.id } = data;
      aiService.clearConversationHistory(sessionId);
      socket.emit('conversation-cleared', { sessionId });
    } catch (error) {
      console.error('Error clearing conversation:', error);
    }
  });

  // Handle voice messages
  socket.on('voice-message', async (data) => {
    try {
      console.log('Processing voice message...');
      
      // For now, we'll handle this as a regular HTTP endpoint
      // since socket.io doesn't handle FormData well
      socket.emit('error', { 
        message: 'Please use the HTTP endpoint for voice messages' 
      });
    } catch (error) {
      console.error('Error processing voice message:', error);
      socket.emit('error', { message: 'Failed to process voice message' });
    }
  });

  // Handle image messages
  socket.on('image-message', async (data) => {
    try {
      console.log('Processing image message...');
      
      // For now, we'll handle this as a regular HTTP endpoint
      // since socket.io doesn't handle FormData well
      socket.emit('error', { 
        message: 'Please use the HTTP endpoint for image messages' 
      });
    } catch (error) {
      console.error('Error processing image message:', error);
      socket.emit('error', { message: 'Failed to process image message' });
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// HTTP endpoints for file uploads
app.post('/api/voice', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file provided' });
    }

    const { provider = 'openai', sessionId = 'default' } = req.body;
    console.log('Processing voice message via HTTP...');

    // Convert audio to text using Whisper
    const transcription = await voiceService.transcribeAudio(req.file.buffer);
    console.log('Transcription:', transcription);

    // Process the transcribed text with AI (with context)
    const response = await aiService.processTextMessage(transcription, provider, sessionId);

    res.json({
      transcription,
      response,
      provider,
      sessionId
    });
  } catch (error) {
    console.error('Error processing voice message:', error);
    res.status(500).json({ error: 'Failed to process voice message' });
  }
});

app.post('/api/image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const { prompt = 'Describe this image in detail', provider = 'openai', sessionId = 'default' } = req.body;
    console.log('Processing image message via HTTP...');

    // Process the image with AI vision (with enhanced context)
    const response = await aiService.processImageMessage(
      req.file.buffer, 
      req.file.mimetype, 
      prompt, 
      provider,
      sessionId
    );

    res.json({
      response,
      provider,
      prompt,
      sessionId
    });
  } catch (error) {
    console.error('Error processing image message:', error);
    res.status(500).json({ error: 'Failed to process image message' });
  }
});

// New endpoint for continuing conversations
app.post('/api/continue', async (req, res) => {
  try {
    const { content, sessionId = 'default' } = req.body;
    
    if (!content) {
      return res.status(400).json({ error: 'No content provided' });
    }

    console.log('Continuing conversation via HTTP...');

    const response = await aiService.continueImageConversation(content, sessionId);

    res.json({
      response,
      sessionId
    });
  } catch (error) {
    console.error('Error continuing conversation:', error);
    res.status(500).json({ error: 'Failed to continue conversation' });
  }
});

// Clear conversation history
app.post('/api/clear', async (req, res) => {
  try {
    const { sessionId = 'default' } = req.body;
    
    aiService.clearConversationHistory(sessionId);

    res.json({
      message: 'Conversation history cleared',
      sessionId
    });
  } catch (error) {
    console.error('Error clearing conversation:', error);
    res.status(500).json({ error: 'Failed to clear conversation' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    services: {
      openai: !!process.env.OPENAI_API_KEY,
      anthropic: !!process.env.ANTHROPIC_API_KEY
    }
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log('Available services:');
  console.log('- OpenAI:', !!process.env.OPENAI_API_KEY ? '✓' : '✗');
  console.log('- Anthropic:', !!process.env.ANTHROPIC_API_KEY ? '✓' : '✗');
});