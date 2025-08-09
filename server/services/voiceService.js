const OpenAI = require('openai');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// Initialize OpenAI client
const openai = process.env.OPENAI_API_KEY ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
}) : null;

class VoiceService {
  constructor() {
    // Create temp directory if it doesn't exist
    this.tempDir = path.join(__dirname, '../temp');
    if (!fs.existsSync(this.tempDir)) {
      fs.mkdirSync(this.tempDir, { recursive: true });
    }
  }

  async transcribeAudio(audioBuffer) {
    if (!openai) {
      throw new Error('OpenAI API key not configured');
    }

    try {
      // Create a temporary file
      const tempFileName = `audio_${uuidv4()}.webm`;
      const tempFilePath = path.join(this.tempDir, tempFileName);
      
      // Write buffer to temporary file
      fs.writeFileSync(tempFilePath, audioBuffer);

      // Create a readable stream for OpenAI
      const audioFile = fs.createReadStream(tempFilePath);
      
      // Transcribe using Whisper
      const transcription = await openai.audio.transcriptions.create({
        file: audioFile,
        model: "whisper-1",
        language: "en", // You can make this configurable
        response_format: "text"
      });

      // Clean up temporary file
      fs.unlinkSync(tempFilePath);

      return transcription;
    } catch (error) {
      console.error('Error transcribing audio:', error);
      throw new Error('Failed to transcribe audio');
    }
  }

  async generateSpeech(text, voice = 'alloy') {
    if (!openai) {
      throw new Error('OpenAI API key not configured');
    }

    try {
      const mp3 = await openai.audio.speech.create({
        model: "tts-1",
        voice: voice, // alloy, echo, fable, onyx, nova, shimmer
        input: text,
      });

      const buffer = Buffer.from(await mp3.arrayBuffer());
      return buffer;
    } catch (error) {
      console.error('Error generating speech:', error);
      throw new Error('Failed to generate speech');
    }
  }

  // Clean up old temporary files (call this periodically)
  cleanupTempFiles() {
    try {
      const files = fs.readdirSync(this.tempDir);
      const now = Date.now();
      const maxAge = 60 * 60 * 1000; // 1 hour

      files.forEach(file => {
        const filePath = path.join(this.tempDir, file);
        const stats = fs.statSync(filePath);
        
        if (now - stats.mtime.getTime() > maxAge) {
          fs.unlinkSync(filePath);
          console.log(`Cleaned up old temp file: ${file}`);
        }
      });
    } catch (error) {
      console.error('Error cleaning up temp files:', error);
    }
  }
}

// Clean up temp files every hour
const voiceService = new VoiceService();
setInterval(() => {
  voiceService.cleanupTempFiles();
}, 60 * 60 * 1000);

module.exports = voiceService;