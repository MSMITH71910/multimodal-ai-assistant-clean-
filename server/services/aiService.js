const OpenAI = require('openai');
const Anthropic = require('@anthropic-ai/sdk');
const langchainService = require('./langchainService');

// Initialize AI clients
const openai = process.env.OPENAI_API_KEY ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
}) : null;

const anthropic = process.env.ANTHROPIC_API_KEY ? new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
}) : null;

class AIService {
  async processTextMessage(content, provider = 'openai', sessionId = 'default') {
    try {
      // Use LangChain for enhanced context and conversation management
      return await langchainService.processTextWithContext(content, provider, sessionId);
    } catch (error) {
      console.error(`Error processing text with LangChain:`, error);
      // Fallback to direct API calls
      if (provider === 'openai' && openai) {
        return await this.processWithOpenAI(content);
      } else if (provider === 'anthropic' && anthropic) {
        return await this.processWithAnthropic(content);
      } else {
        throw new Error(`${provider} is not available or not configured`);
      }
    }
  }

  async processImageMessage(imageBuffer, mimeType, prompt, provider = 'openai', sessionId = 'default') {
    try {
      // Detect specific image analysis types
      const lowerPrompt = prompt.toLowerCase();
      
      if (lowerPrompt.includes('meme') || lowerPrompt.includes('funny') || lowerPrompt.includes('joke')) {
        return await langchainService.analyzeMeme(imageBuffer, mimeType, sessionId);
      } else if (lowerPrompt.includes('document') || lowerPrompt.includes('text') || lowerPrompt.includes('extract') || lowerPrompt.includes('receipt')) {
        return await langchainService.analyzeDocument(imageBuffer, mimeType, sessionId);
      } else {
        // Use enhanced context-aware image processing
        return await langchainService.processImageWithContext(imageBuffer, mimeType, prompt, provider, sessionId);
      }
    } catch (error) {
      console.error(`Error processing image with LangChain:`, error);
      // Fallback to direct API calls
      if (provider === 'openai' && openai) {
        return await this.processImageWithOpenAI(imageBuffer, mimeType, prompt);
      } else if (provider === 'anthropic' && anthropic) {
        return await this.processImageWithAnthropic(imageBuffer, mimeType, prompt);
      } else {
        throw new Error(`${provider} is not available or not configured for image processing`);
      }
    }
  }

  // New method for continuing conversations about images
  async continueImageConversation(content, sessionId = 'default') {
    try {
      return await langchainService.continueImageConversation(content, sessionId);
    } catch (error) {
      console.error(`Error continuing image conversation:`, error);
      return await this.processTextMessage(content, 'openai', sessionId);
    }
  }

  // Clear conversation history
  clearConversationHistory(sessionId = 'default') {
    langchainService.clearConversationHistory(sessionId);
  }

  async processWithOpenAI(content) {
    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are a helpful AI assistant. Provide clear, informative, and engaging responses. Use markdown formatting when appropriate to make your responses more readable."
        },
        {
          role: "user",
          content: content
        }
      ],
      max_tokens: 1000,
      temperature: 0.7,
    });

    return completion.choices[0].message.content;
  }

  async processWithAnthropic(content) {
    const message = await anthropic.messages.create({
      model: "claude-3-sonnet-20240229",
      max_tokens: 1000,
      temperature: 0.7,
      messages: [
        {
          role: "user",
          content: content
        }
      ]
    });

    return message.content[0].text;
  }

  async processImageWithOpenAI(imageBuffer, mimeType, prompt) {
    // Convert buffer to base64
    const base64Image = imageBuffer.toString('base64');
    const dataUrl = `data:${mimeType};base64,${base64Image}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4-turbo",
      messages: [
        {
          role: "system",
          content: "You are a helpful AI assistant with vision capabilities. Analyze images thoroughly and provide detailed, accurate descriptions. Use markdown formatting to make your responses more readable."
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: prompt
            },
            {
              type: "image_url",
              image_url: {
                url: dataUrl,
                detail: "high"
              }
            }
          ]
        }
      ],
      max_tokens: 1000,
      temperature: 0.7,
    });

    return completion.choices[0].message.content;
  }

  async processImageWithAnthropic(imageBuffer, mimeType, prompt) {
    // Convert buffer to base64
    const base64Image = imageBuffer.toString('base64');
    
    // Determine the media type for Anthropic
    let mediaType = mimeType;
    if (mimeType === 'image/jpg') {
      mediaType = 'image/jpeg';
    }

    const message = await anthropic.messages.create({
      model: "claude-3-sonnet-20240229",
      max_tokens: 1000,
      temperature: 0.7,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mediaType,
                data: base64Image
              }
            },
            {
              type: "text",
              text: prompt
            }
          ]
        }
      ]
    });

    return message.content[0].text;
  }

  // Check which services are available
  getAvailableServices() {
    return {
      openai: !!openai,
      anthropic: !!anthropic
    };
  }
}

module.exports = new AIService();