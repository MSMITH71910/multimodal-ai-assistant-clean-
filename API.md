# 🔌 Multimodal AI Assistant - API Documentation

## Base URL
```
http://localhost:5000
```

## 🔍 Health Check

### GET `/api/health`
Check server status and available AI services.

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "services": {
    "openai": true,
    "anthropic": false,
    "langchain": true
  }
}
```

## 🗣️ Voice Processing

### POST `/api/voice`
Process audio file with speech-to-text and AI analysis.

**Request:**
- Content-Type: `multipart/form-data`
- Body:
  - `audio`: Audio file (WebM, WAV, MP3, M4A)
  - `provider`: AI provider (`openai` | `anthropic`)
  - `sessionId`: Session identifier (optional)

**Response:**
```json
{
  "transcription": "What do you see in this image?",
  "response": "I can see a beautiful sunset over the mountains...",
  "provider": "openai",
  "sessionId": "session_123"
}
```

**Features:**
- ✅ OpenAI Whisper integration
- ✅ Context-aware processing
- ✅ Session management
- ✅ Multiple audio format support

## 🖼️ Image Analysis

### POST `/api/image`
Analyze images with AI vision capabilities.

**Request:**
- Content-Type: `multipart/form-data`
- Body:
  - `image`: Image file (JPG, PNG, GIF, WebP, BMP)
  - `prompt`: Analysis prompt
  - `provider`: AI provider (`openai` | `anthropic`)
  - `sessionId`: Session identifier (optional)

**Response:**
```json
{
  "response": "## Visual Analysis\n\nThis image shows...",
  "provider": "openai",
  "prompt": "Describe this image in detail",
  "sessionId": "session_123"
}
```

**Smart Detection:**
- 🎭 **Meme Analysis**: Detects humor and cultural context
- 📄 **Document OCR**: Extracts text with structure
- 🧾 **Receipt Processing**: Itemized data extraction
- 🖼️ **General Analysis**: Comprehensive visual understanding

## 💬 Conversation Continuation

### POST `/api/continue`
Continue conversation with context awareness.

**Request:**
```json
{
  "content": "What colors did you see in the previous image?",
  "sessionId": "session_123"
}
```

**Response:**
```json
{
  "response": "In the previous image, I observed primarily blue and orange tones...",
  "sessionId": "session_123"
}
```

**Features:**
- ✅ Cross-modal context (remembers images in text conversations)
- ✅ Long-term memory within sessions
- ✅ Intelligent context retrieval

## 🧹 Context Management

### POST `/api/clear`
Clear conversation history for a session.

**Request:**
```json
{
  "sessionId": "session_123"
}
```

**Response:**
```json
{
  "message": "Conversation history cleared",
  "sessionId": "session_123"
}
```

## 🔌 WebSocket Events

### Connection
```javascript
const socket = io('http://localhost:5000');
```

### Text Messages
**Send:**
```javascript
socket.emit('text-message', {
  content: "Hello, AI!",
  provider: "openai",
  sessionId: "session_123"
});
```

**Receive:**
```javascript
socket.on('ai-response', (data) => {
  console.log(data.content); // AI response
  console.log(data.provider); // Provider used
});
```

### Conversation Continuation
**Send:**
```javascript
socket.emit('continue-conversation', {
  content: "Tell me more about that image",
  sessionId: "session_123"
});
```

### Clear Context
**Send:**
```javascript
socket.emit('clear-conversation', {
  sessionId: "session_123"
});
```

**Receive:**
```javascript
socket.on('conversation-cleared', (data) => {
  console.log('Context cleared for:', data.sessionId);
});
```

## 🧠 LangChain Integration

### Context-Aware Processing
The API uses LangChain for enhanced AI capabilities:

- **Conversation Memory**: Maintains context across interactions
- **Specialized Prompts**: Different processing for different content types
- **Cross-Modal Understanding**: Connects voice, text, and images
- **RAG Implementation**: Retrieval-augmented generation with context

### Smart Content Detection
The system automatically detects content types and applies specialized processing:

```javascript
// Meme detection
if (prompt.includes('meme') || prompt.includes('funny')) {
  // Uses specialized meme analysis prompt
}

// Document detection  
if (prompt.includes('document') || prompt.includes('extract')) {
  // Uses OCR-focused analysis
}

// Receipt detection
if (prompt.includes('receipt') || prompt.includes('invoice')) {
  // Uses structured data extraction
}
```

## 🔒 Security & Validation

### File Upload Limits
- **Max file size**: 10MB
- **Allowed image types**: JPG, JPEG, PNG, GIF, WebP, BMP
- **Allowed audio types**: WebM, WAV, MP3, M4A

### Error Handling
All endpoints return consistent error responses:

```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Rate Limiting
- Built-in protection against abuse
- Automatic cleanup of temporary files
- Session-based memory management

## 🚀 Advanced Features

### Multi-Provider Support
```javascript
// Switch between AI providers
const providers = ['openai', 'anthropic'];
const response = await fetch('/api/image', {
  method: 'POST',
  body: formData // includes provider: 'anthropic'
});
```

### Session Management
```javascript
// Each session maintains isolated context
const sessionId = socket.id; // Automatic session ID
// Or provide custom session ID
const customSession = 'user_12345';
```

### Fallback Systems
- Automatic failover between AI services
- Graceful degradation if services are unavailable
- Error recovery and retry mechanisms

## 📊 Monitoring & Debugging

### Server Logs
```bash
# Start server with detailed logging
npm run dev

# Check health status
curl http://localhost:5000/api/health
```

### Client Debugging
```javascript
// Enable debug mode in browser console
localStorage.setItem('debug', 'socket.io-client:*');
```

## 🎯 Example Usage Scenarios

### 1. Voice-to-Image Analysis
```javascript
// 1. Upload image
const imageResponse = await fetch('/api/image', {
  method: 'POST',
  body: imageFormData
});

// 2. Ask voice question about the image
const voiceResponse = await fetch('/api/voice', {
  method: 'POST', 
  body: audioFormData // "What colors do you see?"
});
// AI will reference the previously uploaded image
```

### 2. Multi-turn Image Conversation
```javascript
// 1. Upload and analyze image
await fetch('/api/image', { /* ... */ });

// 2. Continue conversation
await fetch('/api/continue', {
  method: 'POST',
  body: JSON.stringify({
    content: "What's the mood of this image?",
    sessionId: "session_123"
  })
});

// 3. Ask follow-up
await fetch('/api/continue', {
  method: 'POST',
  body: JSON.stringify({
    content: "How does the lighting affect the mood?",
    sessionId: "session_123"
  })
});
```

### 3. Document Processing Pipeline
```javascript
// Upload document with OCR prompt
const response = await fetch('/api/image', {
  method: 'POST',
  body: formData // prompt: "Extract all text from this document"
});

// Follow up with specific questions
await fetch('/api/continue', {
  method: 'POST',
  body: JSON.stringify({
    content: "Can you format the extracted text as a table?",
    sessionId: sessionId
  })
});
```

---

This API demonstrates advanced multimodal AI integration with RAG capabilities, real-time processing, and production-ready architecture! 🚀