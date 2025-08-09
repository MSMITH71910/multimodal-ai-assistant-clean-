# Multimodal AI Assistant

A modern, full-stack multimodal AI assistant that I built to explore the capabilities of combining voice, vision, and text AI technologies. This project integrates OpenAI's GPT-4, Whisper, and Vision APIs with Anthropic's Claude to create a seamless conversational experience.

![Main Interface](docs/images/main-interface.png)

## ✨ What This Project Does

I wanted to create something that could handle multiple types of input - whether you want to chat via text, upload an image for analysis, or just speak naturally. The result is this clean, responsive web application that makes AI interaction feel natural and intuitive.

![Image Analysis Demo](docs/images/image-analysis-demo.png)

## 🚀 Features I've Implemented

### 🗣️ Voice Conversations
- Real-time voice recording with visual audio level feedback
- Speech-to-text transcription using OpenAI Whisper
- Recording timer and smooth audio controls

### 🖼️ Image Analysis
- Drag & drop image upload interface
- Support for JPG, PNG, GIF, WebP, and BMP formats
- Custom prompts for detailed image analysis
- Quick prompt suggestions for common use cases

### 💬 Text Chat
- Clean, modern chat interface with markdown support
- Switch between OpenAI GPT-4 and Anthropic Claude
- Message history with timestamps
- Real-time typing indicators

### 🎨 Modern UI/UX
- Glassmorphism design with smooth animations
- Fully responsive - works great on mobile and desktop
- Dark theme with purple gradient aesthetics
- Intuitive controls and visual feedback

## 🛠️ Tech Stack

I chose this stack for its reliability and modern development experience:

**Frontend:**
- React 18 with TypeScript for type safety
- Socket.io for real-time communication
- React Dropzone for file uploads
- React Markdown for rich text rendering
- Lucide React for beautiful icons

**Backend:**
- Node.js with Express for the API
- Socket.io for WebSocket connections
- Multer for handling file uploads
- OpenAI API integration (GPT-4, Whisper, Vision)
- Anthropic API integration (Claude)

## 📋 Prerequisites

Before you can run this project, you'll need:

- Node.js 16+ and npm
- OpenAI API key (required for GPT-4, Whisper, and Vision)
- Anthropic API key (optional, for Claude support)

## 🔧 Installation & Setup

1. **Clone this repository**
   ```bash
   git clone https://github.com/MSMITH71910/multimodal-ai-assistant-clean-.git
   cd multimodal-ai-assistant-clean-
   ```

2. **Install all dependencies**
   ```bash
   npm run install-all
   ```

3. **Configure your API keys**
   ```bash
   cp .env.example .env
   ```
   
   Edit the `.env` file and add your API keys:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   ANTHROPIC_API_KEY=your_anthropic_api_key_here
   PORT=5000
   ```

4. **Run the health check**
   ```bash
   node health-check.js
   ```

5. **Start the development servers**
   ```bash
   npm run dev
   ```

   This starts both the backend (port 5000) and frontend (port 3000) servers.

6. **Open your browser**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 🎯 How to Use

### Text Conversations
Just type your message and hit enter. You can switch between GPT-4 and Claude using the provider selector in the top right.

### Voice Messages
Click the microphone button to start recording. You'll see real-time audio levels as you speak. Click stop when you're done, and the audio will be transcribed and processed.

### Image Analysis
Drag and drop any image onto the upload area, or click to browse. Add a custom prompt describing what you want to know about the image, then hit send.

## 📁 Project Structure

```
multimodal-ai-assistant/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable React components
│   │   ├── App.tsx         # Main application component
│   │   └── types.ts        # TypeScript type definitions
│   └── package.json
├── server/                 # Node.js backend
│   ├── services/           # AI service integrations
│   │   ├── aiService.js    # OpenAI & Anthropic APIs
│   │   └── voiceService.js # Whisper integration
│   ├── index.js           # Express server setup
│   └── package.json
├── docs/images/           # Screenshots and documentation
├── .env.example          # Environment variables template
└── package.json          # Root package configuration
```

## 🔌 API Endpoints

I've built a simple REST API with these endpoints:

- `POST /api/voice` - Upload audio for transcription and AI response
- `POST /api/image` - Upload image with prompt for AI analysis
- `GET /api/health` - Check server status and available services

## 🔒 Security Features

I've implemented several security measures to protect API keys and sensitive data:

- Environment variables for all sensitive configuration
- Comprehensive `.gitignore` to prevent accidental commits of secrets
- File upload validation and size limits
- Temporary file cleanup

### Important Security Notes:
- Never commit your `.env` file to version control
- The `.env.example` file shows required variables without exposing secrets
- API keys should be rotated regularly
- Monitor your API usage to prevent unexpected charges

## 🚀 Available Scripts

- `npm run dev` - Start both frontend and backend in development mode
- `npm run client` - Start only the React frontend
- `npm run server` - Start only the Node.js backend
- `npm run build` - Build the React app for production
- `npm run install-all` - Install dependencies for all packages

## 🎨 Customization

You can easily customize the AI models by updating your `.env` file:

```env
OPENAI_MODEL=gpt-4
OPENAI_VISION_MODEL=gpt-4-turbo
ANTHROPIC_MODEL=claude-3-sonnet-20240229
```

## 🐛 Troubleshooting

**"OpenAI API key not configured"**
- Check that your `.env` file has the correct `OPENAI_API_KEY`
- Restart the server after adding the key

**Microphone not working**
- Grant microphone permissions in your browser
- HTTPS is required for microphone access in production

**Socket connection issues**
- Ensure both frontend and backend servers are running
- Check that ports 3000 and 5000 aren't blocked by firewall

## 🤝 Contributing

I welcome contributions! Here's how you can help:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Test thoroughly
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- OpenAI for their incredible GPT-4, Whisper, and Vision APIs
- Anthropic for the Claude API
- The React team for building such a great framework
- The open-source community for all the amazing libraries used in this project

---

**Note:** This application requires API keys from OpenAI and optionally Anthropic. API usage will incur costs based on your usage patterns. Please monitor your API usage and set appropriate limits to avoid unexpected charges.

Built with ❤️ by [MSMITH71910](https://github.com/MSMITH71910)